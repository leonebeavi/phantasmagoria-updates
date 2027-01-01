const mountedStyles1030=new WeakMap()
function hasPanelStyle1030(doc,key){return !!mountedStyles1030.get(doc)?.get(key)?.isConnected}
function mountPanelStyle1030(core,doc,key,text){
 if(!doc?.head)return null
 let map=mountedStyles1030.get(doc)
 if(!map){map=new Map();mountedStyles1030.set(doc,map)}
 const existing=map.get(key)
 if(existing?.isConnected)return existing
 const style=doc.createElement('style')
 style.dataset.phStyle1030=key
 style.textContent=typeof text==='function'?text():typeof text==='string'?text:text?.text||''
 doc.head.appendChild(style)
 map.set(key,style)
 if(core)(core.mountedStyles1030??=new Set()).add(style)
 return style
}
function adoptLastStyle1030(core,doc,key,container){
 if(!doc?.head||!container)return
 const style=container.lastElementChild
 if(!style||style.tagName!=='STYLE')return
 let map=mountedStyles1030.get(doc)
 if(!map){map=new Map();mountedStyles1030.set(doc,map)}
 const existing=map.get(key)
 if(existing?.isConnected){style.remove();return existing}
 style.dataset.phStyle1030=key
 doc.head.appendChild(style)
 map.set(key,style)
 if(core)(core.mountedStyles1030??=new Set()).add(style)
 return style
}
module.exports=class Diary extends Plugin{
 findOpenLeaf(f){if(!f?.path)return null;const w=this.app.workspace,kind=f.extension==='md'?'markdown':f.extension==='canvas'?'canvas':null;if(!kind)return null;const leaves=w.getLeavesOfType(kind).filter(l=>l.view?.file===f||l.view?.file?.path===f.path||kind==='canvas'&&l.view?.getState?.()?.file===f.path);return leaves.find(l=>l===w.activeLeaf)??leaves[0]??null;}
 async revealResource(leaf){const w=this.app.workspace;if(typeof w.revealLeaf==='function')await w.revealLeaf(leaf);else w.setActiveLeaf(leaf,{focus:true});return leaf;}
 async openResource(f,options={}){if(['Knowledge','Updates','Session Notes'].includes(options.tab))options={...options,tab:'Notes'};if(!f?.path||!['md','canvas'].includes(f.extension))return null;const w=this.app.workspace,key=f.path,queue=this.resourceOpens??=new Map();const prior=queue.get(key)??Promise.resolve();const task=prior.catch(()=>{}).then(async()=>{if(this.app.vault.getAbstractFileByPath(key)?.path!==key)throw Error('Nota indisponível: '+key);let leaf=this.findOpenLeaf(f);const existing=!!leaf;if(!leaf){leaf=w.getLeaf(options.current?false:'tab');try{await leaf.openFile(f,{...(options.background?{active:false}:{}),...(options.mode?{state:{mode:options.mode,...(options.mode==='source'?{source:false}:{})}}:{})});}catch(e){if(!options.current)leaf.detach?.();throw e;}}else if(!options.background||options.revealExisting){await this.revealResource(leaf);}if(existing&&options.forceMode&&options.mode&&leaf.view?.getMode?.()!==options.mode){const view=leaf.getViewState?.();if(view)await leaf.setViewState({...view,state:{...view.state,mode:options.mode,...(options.mode==='source'?{source:false}:{})}});}
 return leaf;});queue.set(key,task);try{return await task;}finally{if(queue.get(key)===task)queue.delete(key);}}
 startReaders(){
 const w=this.app.workspace;this.readers=new Map();this.live=true;
 const drop=(leaf,p)=>{clearTimeout(p.homeTimer291);p.release24?.();this.readers.delete(leaf);this.panels.delete(p);p.md?.unload();p.observer?.disconnect();p.tools?.remove();p.el.remove()};
 const scan=()=>{
 if(!this.live)return;
 const leaves=w.getLeavesOfType('markdown');
 for(const [leaf,p] of this.readers){
 if(!leaves.includes(leaf)||leaf.view?.file?.path!==p.path||leaf.view?.getMode?.()!=='preview'||!p.el.isConnected||!p.el.parentElement?.contains(p.native))drop(leaf,p)
 }
 for(const leaf of leaves){
 const view=leaf.view,f=view?.file;
 if(!f||view.getMode?.()!=='preview'||this.readers.has(leaf)||!['work','note','quote','thought','idea','collection'].includes(this.meta(f).type)&&!(f.path.startsWith('Autores/')&&this.meta(f).type==='ph-author'))continue;
 const native=view.containerEl?.querySelector('.markdown-reading-view > .markdown-preview-view');
 if(!native?.isConnected)continue;
 const el=native.ownerDocument.createElement('div');el.className='ph-home ph-reader markdown-rendered';
 const p={el,view,native,path:f.path,stack:[],limit:this.size,sub:'Visão Geral',tab:'Início'};
 native.after(el);this.readers.set(leaf,p);this.panels.add(p);
 if(typeof ResizeObserver!=='undefined'){
 let wide=view.containerEl.clientWidth>=525;
 p.observer=new ResizeObserver(()=>{const next=view.containerEl.clientWidth>=525;if(next!==wide&&p.el.isConnected){wide=next;this.queue24(p)}});p.observer.observe(view.containerEl)
 }

 try{this.draw(p);if(el.childElementCount)el.dataset.ready='yes'}catch(err){drop(leaf,p);console.error(err)}
 }};
 this.scan=()=>{clearTimeout(this.scanTimer);this.scanTimer=setTimeout(scan,60)};
 for(const name of ['layout-change','active-leaf-change','file-open'])this.registerEvent(w.on(name,this.scan));
 this.registerEvent(this.app.metadataCache.on('changed',this.scan));w.onLayoutReady(this.scan);
 this.register(()=>{this.live=false;clearTimeout(this.scanTimer);for(const [leaf,p] of this.readers)drop(leaf,p)})
 }
 async openNative(f){
 if(!f)return;
 try{await this.openResource(f,{mode:'preview'});this.scan?.()}catch(e){new Notice('Não foi possível abrir a ficha. '+e.message)}
 }
 setupUpdates(){
 this.registerMarkdownCodeBlockProcessor('phantasmagoria-update',(src,el,ctx)=>{
 const msg=el.createEl('p');let pkg;
 try{
 pkg=JSON.parse(src);
 if(ctx.sourcePath!==pkg.name+'.md'||!/^Phantasmagoria-[0-9.]+-Instalador$/.test(pkg.name)||!Array.isArray(pkg.files)||!pkg.files.length)throw Error('Abra a nota original na raiz do vault.');
 }catch(e){msg.setText(e.message);return}
 const ad=this.app.vault.adapter,base=this.app.vault.configDir;
 const permitted=new Set(['Sistema/Verificação.md','Sistema/Guia de uso.md','Sistema/Guia de estilo.md','Sistema/Organização.md','Sistema/Changelog.md','Sistema/Testes e manutenção.md',base+'/snippets/phantasmagoria.css']);
 for(const k of ['core','compact-reading','navigation','reference-guard'])for(const name of ['main.js','styles.css','manifest.json'])permitted.add(base+'/plugins/phantasmagoria-'+k+'/'+name);
 const skipped=new Set()
 const preserved=()=>skipped.size?' Mantive a documentação local em '+[...skipped].join(', ')+'.':''
 const check=async()=>{
 skipped.clear()

 const paths=new Set();let done=true;
 for(const {path,before,after} of pkg.files){
 if(!permitted.has(path)||paths.has(path)||typeof after!=='string'||!after.length||!(before===null||typeof before==='string'))throw Error('Arquivo inesperado.');
 paths.add(path);
 const prev=await ad.exists(path)?await ad.read(path):null;
 if(prev!==after){
 if(prev!==before&&path.startsWith('Sistema/')&&path.endsWith('.md')){skipped.add(path);continue}
 if(prev!==before)throw Error('Versão local diferente em '+path)
 done=false
 }
 }
 if(!done&&pkg.from!==this.manifest.version){
 const disk=JSON.parse(await ad.read(base+'/plugins/phantasmagoria-core/manifest.json'))
 if(disk.version!==pkg.from)throw Error('Instalado '+disk.version+'. A atualização requer '+pkg.from+'.')
 }
 return done};
 msg.setText('Arquivos do pacote · '+pkg.files.map(x=>x.path).join(', '));
 const controls=el.createDiv({cls:'ph-bar'});
 button(controls,'Verificar',async()=>{try{msg.setText((await check()?'Já instalado.':'Compatível. Nenhum arquivo alterado.')+preserved())}catch(e){msg.setText(e.message)}});
 button(controls,'Instalar',async()=>{
 try{if(await check()){msg.setText('Já instalado.'+preserved());return}}catch(e){msg.setText(e.message);return}
 const modal=new Modal(this.app);utility618(modal);modal.titleEl.setText('Confirmar Instalação');
 const omit=new Set(skipped)
 modal.contentEl.createEl('p',{text:'Instale apenas notas de origem confiável. Arquivos a atualizar: '+pkg.files.filter(f=>!skipped.has(f.path)).map(f=>f.path).join(', ')+preserved()});
 button(modal.contentEl,'Confirmar',async()=>{
 modal.close();if(this.updating||this.busy140||this.sync143||this.restart140)return new Notice("Operação em andamento ou reinício pendente.");this.updating=true;const touched=[];
 try{
 if(await check()){msg.setText('Já instalado.'+preserved());return}
 if(omit.size!==skipped.size||[...omit].some(p=>!skipped.has(p)))throw Error('Arquivos alterados. Verifique novamente.')
 const file=base+'/phantasmagoria-backup-'+Date.now()+'.json';
 const entries=[];for(const {path,after,before:expected} of pkg.files){if(skipped.has(path))continue;const before=await ad.exists(path)?await ad.read(path):null;if(before!==expected&&before!==after)throw Error('Versão local diferente.');if(before!==after)entries.push({path,before,after})}
 const data=JSON.stringify(entries.map(({path,before})=>({path,before})));await ad.write(file,data);
 if(await ad.read(file)!==data)throw Error('Backup não confirmado.');
 for(const entry of entries){
 const {path,before,after}=entry;
 if((await ad.exists(path)?await ad.read(path):null)!==before)throw Error('Alteração concorrente.');
 touched.push(entry);await ad.write(path,after);if(await ad.read(path)!==after)throw Error('Falha de verificação.');
 }
 if(!pkg.test)this.restart140=true;msg.setText(pkg.test?'Teste Concluído · Sistema/Verificação.md':'Instalado. Feche e reabra o Obsidian.'+preserved());
 }catch(e){let failed=false;for(const {path,before} of touched.reverse())try{if(before===null){if(await ad.exists(path))await ad.remove(path)}else await ad.write(path,before)}catch{failed=true}
 msg.setText(e.message+(failed?' Verifique o backup.':' Instalação interrompida.'))}finally{this.updating=false}
 });modal.open()
 })
 })
 }
 async onload(){
 catalogApp993=this.app
 this.register(()=>{forget983(this.app);if(catalogApp993===this.app)catalogApp993=null})
 {
 const sheet=document.createElement('style')
 if(phone29())sheet.textContent=`.ph-home.ph-home .ep17{grid-template-columns:46px minmax(0,1fr) 32px!important}
.ph-home.ph-home .ph-grid{padding-inline:7px!important}
.ph-home.ph-home :is(.sync18,.oracle121){min-width:32px!important;min-height:32px!important;padding:0!important}
.ph-home.ph-home :is(.ep17,.rail19) button{min-height:32px!important;min-width:32px!important}
.modal:is(.ph-form-modal,.ph-util618){max-width:calc(100vw - 12px)!important;max-height:calc(100dvh - 16px)!important;overflow-y:auto!important;overscroll-behavior:contain}
.modal .ph-form.ph-form .ph-foot{flex-wrap:wrap!important;gap:5px!important}
.modal .ph-form.ph-form .ph-foot button{min-height:34px!important;max-width:100%;white-space:normal!important}
.modal .ph-form.ph-form .query29>input:first-child{grid-column:1/-1!important;width:100%!important}
.modal .ph-form.ph-form .query29>button{width:36px!important;height:36px!important;padding:0!important}
@media(max-height:500px){
.modal.ph-form-modal.ph-form-modal{display:block!important}
.modal.ph-form-modal .modal-content.ph-form,.modal.ph-form-modal .ph-form .ph-fields{overflow:visible!important;max-height:none!important;height:auto!important;flex:none!important}
.modal.ph-form-modal .ph-form .ph-foot{position:static!important}
}
@media(max-width:600px){
.ph-home.ph-home .ep17>*{overflow-wrap:anywhere}
.ph-home.ph-home .p11-name{font-size:14px!important;letter-spacing:normal!important;white-space:normal!important;overflow-wrap:anywhere;line-height:1.15!important}
.ph-home.ph-home .ph-nav{display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;gap:5px!important}
.ph-home.ph-home .ph-nav>button,.ph-home.ph-home .ph-bar:is(.p9-shelves,.authorShelves1713,.filter160)>button,.ph-home.ph-home .ph-bar.filter160>select{width:100%!important;min-width:0!important;max-width:none!important;height:36px!important;min-height:36px!important;padding-inline:3px!important}
.ph-home.ph-home .ph-nav>button{grid-area:auto/auto/auto/span 4!important;font-size:12px!important}
.ph-home.ph-home .ph-nav>button:nth-of-type(n+7){grid-column:span 3!important}
.ph-home.ph-home .ph-bar.p9-shelves{display:grid!important;grid-template-columns:36px repeat(2,minmax(0,1fr))!important;gap:5px!important}
.ph-home.ph-home .ph-bar:is(.p9-shelves,.authorShelves1713)>*{grid-area:auto!important}
.ph-home.ph-home .ph-bar.p9-shelves>button:first-of-type{grid-area:1/1!important}
.ph-home.ph-home .ph-bar.p9-shelves>button:nth-of-type(2){grid-area:2/1!important}
.ph-home.ph-home.ph-home.ph-home .ph-bar.p9-shelves{grid-template-columns:36px repeat(2,minmax(0,1fr))!important}
.ph-home.ph-home .ph-bar.v-filters.filter160{--mini207:36px}
.ph-home.ph-home.ph-home .ph-bar.p9-shelves .shelfSearch207{grid-template-columns:36px minmax(0,1fr)}
.ph-home.ph-home.ph-home .ph-bar.p9-shelves .shelfSearch207 button.group207{width:100%!important;min-width:0!important;max-width:none!important;height:36px!important;min-height:36px!important;max-height:none!important}
.ph-home.ph-home.ph-home .ph-bar.p9-shelves .shelfSearch207 input.p9-search{min-height:36px!important}
.ph-home.ph-home .ph-bar.p9-shelves>:is(input,.p9-search){grid-column:1/-1!important;min-height:36px}
.ph-home.ph-home.ph-home .ph-bar.v-filters.filter160{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr)) 36px!important;gap:5px!important}
.ph-home.ph-home.ph-home .ph-bar.v-filters.filter160>select{grid-area:auto!important}
.ph-home.ph-home.ph-home .ph-bar.v-filters.filter160:has(>select:last-of-type:nth-of-type(odd))>select:first-of-type{grid-column:span 2!important}
.ph-home.ph-home.ph-home .ph-bar.v-filters.filter160>button:first-of-type{grid-area:1/3!important}
.ph-home.ph-home.ph-home .ph-bar.v-filters.filter160>button:last-of-type{grid-area:2/3!important}
.ph-home.ph-home .ph-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;column-gap:12px!important}
.ph-home.ph-home .ph-hero{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
.ph-home.ph-home .ph-hero>.p11-jacket{width:min(40%,150px)!important;margin-inline:auto!important}
.ph-home.ph-home .ph-hero .ph-stats157.p7-fields:has(>:nth-child(4)){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
.ph-home.ph-home .ph-hero .ph-stats157.durationFields30.p7-fields:has(>:nth-child(5))>:nth-child(5):last-child{grid-column:1/-1}
.ph-home.ph-home .resume650>div{flex-basis:100%!important}
.ph-home.ph-home .ph-tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.ph-home.ph-home .ph-tiles :is(small,strong),.modal .echo-check{overflow-wrap:anywhere;white-space:normal!important}
.modal.ph-form-modal.ph-form-modal{padding:12px!important}
.modal .ph-form.ph-form .ph-line:is(.ph-four,.ph-vol,.ph-twoone){grid-template-columns:repeat(2,minmax(0,1fr))!important}
.modal .ph-form.ph-form .ph-line>*{min-width:0}
.modal .ph-form.ph-form :is(input:not([type=checkbox]),select,textarea){font-size:16px!important;max-width:100%}
}
@media(max-width:600px){
.ph-home.ph-home .ph-bar:not(.p9-shelves):has(>input):has(>select){display:flex!important;flex-wrap:wrap!important;gap:5px!important}
.ph-home.ph-home .ph-bar:not(.p9-shelves):has(>select)>input{flex:1 0 100%!important;min-height:36px!important}
.ph-home.ph-home .ph-bar:has(>input)>select{flex:1 1 115px!important;max-width:100%!important;min-height:34px!important}
.ph-home.ph-home .ph-bar:has(>input)>button{min-height:34px!important;min-width:34px!important}
}
`
 sheet.textContent+=`
/* Phantasmagoria 2 · shared reading and touch controls */
:is(.ph-home,.picker22) button.pd-control.more254{
 --ph-ink:#b58af9;display:flex!important;align-items:center;justify-content:center;grid-column:1/-1;justify-self:center;
 box-sizing:border-box;flex:none;width:min(76px,100%)!important;min-width:0!important;max-width:100%!important;
 height:22px!important;min-height:22px!important;max-height:none!important;padding:0 6px!important;margin:6px auto 2px!important;
 font:500 11px/1.2 var(--font-interface,system-ui)!important;text-align:center!important;white-space:nowrap!important;
 border:1px solid var(--background-modifier-border,#343332);border-radius:6px;background:transparent;box-shadow:none;
 color:var(--text-muted,#989696)!important;-webkit-text-fill-color:currentColor!important;cursor:pointer
}
:is(.ph-home,.picker22) button.pd-control.more254:is(:hover,:focus-visible,:active){
 color:var(--ph-ink)!important;border-color:var(--ph-ink)!important;background-color:#b58af914!important
}
:is(.ph-home,.picker22) button.pd-control.more254:focus-visible{outline:1px solid var(--ph-ink);outline-offset:2px}
:is(.ph-home,.picker22) :is(.episodes17,.p9-results,.rows22) button.pd-control.more254{margin-block:4px 2px!important}
.ph-home .p9-day:has(+button.more254)>.updates650{padding-bottom:0}
.ph-home.ph-home .resume650:is(.continue290,.buy290,.launches25)+button.pd-control.more254{margin-block:3px 0!important}
.ph-home.ph-home .resume650:is(.continue290,.buy290,.launches25)+button.pd-control.more254+.ph-section{margin-block-start:9px!important}
@media(pointer:coarse){
 :is(.ph-home,.picker22) button.pd-control.more254{height:28px!important;min-height:28px!important;position:relative;overflow:visible!important}
 .ph-home .resume650:is(.continue290,.buy290,.launches25)+button.pd-control.more254::before{content:"";position:absolute;inset:-5px -8px}
}

.ph-home,.ph-util618,.ph-form-modal{--ph-action200:#7dcab5;--ph-line200:var(--background-modifier-border);--ph-radius200:7px}
 .ph-util618 .tools200{
 display:grid;grid-template-columns:minmax(0,1fr) clamp(106px,31%,166px);gap:6px;align-items:center;margin:8px 0}
 .ph-util618 .tools200>:is(input,select){
 margin:0!important;line-height:1.2!important;padding:3px 8px!important;width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box;
 font:inherit;font-size:12px!important;color:var(--text-normal)!important;border:1px solid var(--ph-line200)!important;border-radius:6px!important;
 height:28px!important;min-height:28px!important;max-height:28px!important;background:transparent!important;box-shadow:none!important}
 .ph-util618 .tools200 input::placeholder{font-size:inherit!important;color:var(--text-muted);opacity:1}
 .ph-util618 .tools200 select{
 appearance:none!important;-webkit-appearance:none!important;padding-right:22px!important;color:var(--text-muted)!important;
 text-overflow:ellipsis;background-image:linear-gradient(45deg,transparent 46%,currentColor 48% 66%,transparent 68%),linear-gradient(-45deg,transparent 46%,currentColor 48% 66%,transparent 68%)!important;
 background-size:5px 5px!important;background-position:right 12px center,right 8px center!important;background-repeat:no-repeat!important}
 .ph-util618 .tools200 select:focus-visible{color:var(--text-normal)!important}
 @media(max-width:450px){
  .ph-util618 .tools200>:is(input,select){height:30px!important;min-height:30px!important;max-height:30px!important}
 }
.ph-form-modal button.brief200{
 display:inline-flex;align-items:center;justify-content:center;height:auto!important;max-width:100%!important;min-height:26px!important;width:auto!important;padding:3px 8px!important;box-shadow:none!important;border:1px solid var(--ph-line200)!important;border-radius:6px!important;background:transparent!important;font-size:12px!important;line-height:1.3!important;color:var(--text-muted)!important}
.ph-util618 .diag-alert[hidden],.ph-util618 .tools200[hidden]{display:none!important}
.ph-util618 :is(input,select,button):focus-visible{outline:2px solid var(--ph-action200)!important;outline-offset:2px}
.ph-home .edition200{color:var(--text-muted);font-size:12px;line-height:1.5;margin-block:6px;overflow-wrap:anywhere}
@media(pointer:coarse){
 .ph-util618 .diag-tools button.pd-control,.ph-form-modal button.brief200{min-height:36px!important;min-width:36px!important}
}
@media(prefers-reduced-motion:reduce){.ph-home *,.ph-util618 *{transition:none!important;animation-duration:0s!important}}
.ph-form-modal .ph-line label.role200{grid-column:1/-1;display:flex!important;align-items:center;gap:7px;flex-direction:row!important;color:var(--text-muted);font-size:12px}
.ph-tiles.add201{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;container-type:inline-size}
.ph-tiles.add201 button.ph-tile{width:100%;min-height:54px}
.ph-tiles.add201 .ph-icon{flex:none}
.ph-home.ph-home .ph-tiles.guides240{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.ph-home.ph-home .guides240 .ph-tile{width:100%;gap:8px}
.ph-home.ph-home .guides240 .ph-icon{flex:none}
.ph-home.ph-home .guides240 .ph-tile small{font-weight:400!important;color:var(--text-muted,#989696)!important;-webkit-text-fill-color:currentColor!important;font-size:11.5px!important}
@container(max-width:536px){
 .ph-home.ph-home .guides240 .ph-tile{justify-content:center;padding:6px 2px!important;gap:5px;min-height:40px}
 .ph-home.ph-home .guides240 .ph-tile small{display:none!important}
 .ph-home.ph-home .guides240 .ph-tile strong{font-size:12px!important;white-space:normal!important}
}
@container(max-width:385px){
 .ph-home.ph-home .guides240 .ph-tile{flex-direction:column;gap:4px;min-height:50px;text-align:center}
}
@container(max-width:255px){.ph-home.ph-home .ph-tiles.guides240{grid-template-columns:1fr!important}}

.ph-tiles.add201 :is(strong,small){white-space:normal;overflow-wrap:anywhere;text-overflow:clip}
@container(max-width:414px){
 .ph-tiles.add201 button.ph-tile{grid-column:1/-1;min-height:50px;padding:8px 10px}
}
.ph-tiles.add201 button:focus-visible{outline:2px solid #71bba8;outline-offset:2px}
`
 sheet.textContent+=`
.ph-bar.p7-tools>button.echo-star,
:is(.ph-home,.modal,.p7-tools) button.partner-btn240.partner-btn240{
 display:inline-flex!important;justify-content:center;align-items:center;padding:0!important;min-width:24px!important;width:24px!important;height:24px!important;min-height:24px!important;
 flex:0 0 24px!important;vertical-align:middle!important;box-shadow:none!important;color:var(--text-muted)!important;background:transparent!important;border:1px solid var(--background-modifier-border)!important;border-radius:5px!important}
.modal .modal-title button.partner-btn240{margin-left:8px!important;vertical-align:middle!important}
:is(.ph-home,.modal,.p7-tools) button.partner-btn240 .ph-icon{display:inline-flex;align-items:center}
:is(.ph-home,.modal,.p7-tools) button.partner-btn240.partner-btn240 svg,.partner-mark240.partner-mark240 svg{width:14px!important;height:14px!important;stroke:currentColor!important;stroke-width:1.7!important;fill:none!important;transition:fill .14s ease}
:is(.ph-home,.modal,.p7-tools) button.partner-btn240.partner-btn240:is(:hover,:focus-visible,.mixed240,[aria-pressed=true]){color:#ef80ad!important;border-color:color-mix(in srgb,#ef80ad 69%,#191819)!important}
:is(.ph-home,.modal,.p7-tools) button.partner-btn240.partner-btn240[aria-pressed=true] svg,.partner-mark240.partner-mark240:not(.mixed240) svg{fill:#ef80ad!important;stroke:#ef80ad!important}
.ph-home .partner-mark240,.p7-tools .partner-mark240{color:#ef80ad!important;display:inline-flex;align-items:center;pointer-events:none;flex:none}
.ph-home .corner161>.partner-mark240{z-index:5;position:absolute;bottom:-6px;left:0;width:16px;height:16px;justify-content:center;filter:drop-shadow(0 1px 2px #070409)}
.ph-home .journal611 .ph-note-card>.corner161>.partner-mark240 svg{width:13px!important;height:13px!important}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group)),.ph-home.ph-home .journal611 .ph-note-card>.corner161{--ph-corner-edge:-7px;--ph-corner-y:-10px;--ph-corner-w:24px}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group))>:is(.partner-mark240,button.echo-star,button.shop634),.ph-home.ph-home .journal611 .ph-note-card>.corner161>button.echo-star{bottom:var(--ph-corner-y)!important;width:var(--ph-corner-w)!important;height:24px!important;min-width:0!important;max-width:var(--ph-corner-w)!important;min-height:24px!important;max-height:24px!important;box-sizing:border-box}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group))>button.shop634{right:calc(var(--ph-corner-edge) + var(--ph-corner-w))!important}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group))>button:is(.shop634,.echo-star){transform:none!important;gap:0!important;border:0!important}
.ph-home .corner161:has(>button:is(.poster158,.p9-group))>.partner-mark240{left:var(--ph-corner-edge)}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group))>button.echo-star,.ph-home.ph-home .journal611 .ph-note-card>.corner161>button.echo-star{right:var(--ph-corner-edge)!important}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group))>:is(.partner-mark240,button.echo-star,button.shop634) svg{
 position:absolute!important;inset:0!important;margin:auto!important;display:block!important;width:16px!important;height:16px!important;pointer-events:none}
.ph-home.ph-home .corner161:has(>button:is(.poster158,.p9-group))>button.echo-star>.ph-icon{display:contents!important}
.ph-home .corner161>.partner-mark240.mixed240 svg{fill:#161416!important}
.ph-home .journal611 .ph-note-card>.corner161>.partner-mark240{top:calc(50% + 12px);left:-9px;bottom:auto}
.ph-home .partner-hidden240{display:flex;gap:10px;justify-content:center;align-items:center;color:var(--text-muted);font-size:12px;margin:20px 0}
:is(.ph-home,.ph-tiles) .partner-mark240.inline240{display:inline-flex;color:#ef80ad!important;vertical-align:-1px;margin-inline-end:5px}
:is(.ph-home,.ph-tiles) .partner-mark240.inline240 svg{width:11px!important;height:11px!important}
`
 sheet.textContent+=`
/* Composition and affinity controls: responsive, compact, and consistent with preferences. */
.ph-home .tasteWeightPanel352{--knob-size:13px;--rail-size:5px;--range-height:36px;--tag-ink:#89b1d8;border:1px solid var(--background-modifier-border);border-radius:7px;padding:12px;display:grid;gap:0;container-type:inline-size;-webkit-user-select:none;user-select:none}
.ph-home .tasteWeightGrid352{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));row-gap:12px;margin:5px 0 0}
.ph-home .tasteWeightGrid352>.weightCard354{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:5px;padding:0 4px;text-align:center;color:var(--weightInk352)}
.ph-home .weightCard354+.weightCard354{border-left:1px solid var(--background-modifier-border)}
.ph-home.ph-home .weightLabel352{display:block!important;width:100%!important;margin:0!important;padding:0!important;font-size:11px;font-weight:500;color:var(--weightInk352);white-space:normal;line-height:1.3;text-align:center!important}
.ph-home.ph-home .weightValue352{display:block!important;width:100%!important;margin:0!important;padding:0!important;color:var(--weightInk352)!important;-webkit-text-fill-color:var(--weightInk352)!important;font-size:18px!important;font-weight:500!important;line-height:1.1!important;font-variant-numeric:tabular-nums;text-align:center!important;white-space:nowrap}
.ph-home.ph-home .weightValue352>:is(.weightNumber353,.weightPercent353){display:inline!important;width:auto!important;margin:0!important;padding:0!important;color:inherit!important;-webkit-text-fill-color:inherit!important;font:inherit!important;line-height:inherit!important;vertical-align:baseline!important}
.ph-home .weightBar352{position:relative;height:var(--range-height);display:flex;align-items:center;touch-action:none;cursor:ew-resize;margin:0 8px;overflow:visible}
.ph-home .weightRail354{width:100%;height:var(--rail-size);border-radius:99px;overflow:hidden;display:flex;align-items:stretch;pointer-events:none}
.ph-home .weightSegment354{flex:0 0 auto;height:100%;transition:width 95ms ease-out}
.ph-home.ph-home .weightBoundary354{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;opacity:0!important;pointer-events:none!important}
.ph-home :is(.weightHandle354,.tagHandle816){position:absolute;top:50%;width:var(--knob-size);height:var(--knob-size);border-radius:50%;background:#faf9f7;transform:translate(-50%,-50%);box-shadow:0 0 0 1px #15141355,0 1px 4px #0006;pointer-events:none;z-index:1}
.ph-home .weightHandle354{transition:left 95ms ease-out,top 95ms ease-out}
.ph-home .weightBar352.dragging354 :is(.weightHandle354,.weightSegment354){transition:none}
.ph-home .weightBoundary354:focus-visible+.weightHandle354,.ph-home .tagRange816 input:focus-visible+.tagTrack816 .tagHandle816{outline:2px solid var(--text-accent);outline-offset:3px;z-index:2}
@media(prefers-reduced-motion:reduce){.ph-home :is(.weightHandle354,.weightSegment354){transition:none}}
.ph-home .weightFoot352{--weightActionSize355:28px;display:flex;justify-content:flex-end;gap:6px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--background-modifier-border);padding-top:6px}
.ph-home .weightFoot352 .tagWeight815{flex:1 1 250px;display:flex;align-items:center;gap:9px;min-width:0;margin-right:8px;color:var(--tag-ink);font-size:12px}
.ph-home .tagLabel816{display:inline-flex;align-items:center;gap:6px;font-weight:500}
.ph-home .tagLabel816>span:first-child{display:flex}
.ph-home .tagLabel816 svg{width:14px!important;height:14px!important}
.ph-home .tagWeight815 strong{flex:none;width:4.5ch;color:inherit;text-align:right;font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}
.ph-home .tagRange816{position:relative;min-width:0;flex:1 1 0;height:var(--range-height)}
.ph-home.ph-home .tagWeight815 .tagRange816 input[type=range]{position:absolute!important;inset:0!important;opacity:0!important;z-index:2;-webkit-appearance:none!important;appearance:none!important;box-sizing:border-box!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;cursor:pointer;touch-action:pan-y}
.ph-home.ph-home .tagWeight815 .tagRange816 input[type=range]::-webkit-slider-thumb{-webkit-appearance:none!important;appearance:none!important;box-sizing:border-box!important;width:16px!important;height:16px!important;margin:0!important;border:0!important}
.ph-home.ph-home .tagWeight815 .tagRange816 input[type=range]::-moz-range-thumb{width:16px!important;height:16px!important;margin:0!important;border:0!important}
.ph-home .tagTrack816{position:absolute;top:50%;left:8px;right:8px;transform:translateY(-50%);height:var(--rail-size);pointer-events:none;border-radius:99px;background:var(--background-modifier-border)}
.ph-home .tagTrack816:before{content:"";display:block;width:var(--tag-progress);height:100%;border-radius:inherit;background:var(--tag-ink)}
.ph-home .tagHandle816{left:var(--tag-progress)}
.ph-home .tagRange816 input:active+.tagTrack816 .tagHandle816{box-shadow:0 0 0 4px #89b1d840}
.ph-home.ph-home .weightFoot352>button.pd-control{height:var(--weightActionSize355)!important;min-height:var(--weightActionSize355)!important;max-height:var(--weightActionSize355)!important;margin:0!important}
.ph-home.ph-home .weightFoot352>button.weightReset355{width:var(--weightActionSize355)!important;min-width:var(--weightActionSize355)!important;max-width:var(--weightActionSize355)!important;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;color:var(--text-muted)}
.ph-home .weightReset355 svg{width:14px!important;height:14px!important;flex:none}
@media(pointer:coarse){.ph-home .tasteWeightPanel352{--range-height:44px;--knob-size:14px}.ph-home .weightFoot352{--weightActionSize355:36px}}
@container(max-width:490px){.ph-home .tasteWeightGrid352{grid-template-columns:repeat(2,minmax(0,1fr))}.ph-home .weightCard354:nth-child(3){border-left:none}}
@container(max-width:405px){.ph-home .weightFoot352 .tagWeight815{flex-basis:100%;margin-right:0;gap:6px}.ph-home .weightFoot352{row-gap:1px;padding-top:2px}}
@container(max-width:345px){.ph-home .weightFoot352 .tagWeight815{display:grid;grid-template-columns:1fr auto;gap:0;padding-top:8px}.ph-home .tagRange816{grid-row:2;grid-column:1/-1}.ph-home .tagWeight815 strong{grid-row:1;grid-column:2}}
.ph-form .compositionRow352,.ph-form-modal .compositionRow352{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ph-form .compositionRow352>label,.ph-form-modal .compositionRow352>label{min-width:0}
@media(max-width:560px){:is(.ph-form,.ph-form-modal) .compositionRow352{grid-template-columns:1fr}}
`
 sheet.textContent+=checkboxCSS343+tabletCSS443+ratingHistoryCSS451+selectCSS510+visualCSS520+syncCSS800+uiCSS810+curationCSS900
 sheet.textContent+='img.ph-panel-image{pointer-events:none!important}'
 document.head.appendChild(sheet)
 this.register(()=>sheet.remove())
 }
 try{await load140(this);await clean143(this)}catch(e){new Notice('Catálogo local · '+e.message,10000)}
 const settings=this.settings=await this.loadData()||{};this.size=settings.pageSize||60;;storageCore830.set(this.app.vault,this);this.register(()=>storageCore830.delete(this.app.vault))
 authorFilters204(settings.filters630)
 settings.filters630=settings21(settings.filters630||{})
 mergeRecommendationPrefs916(settings)
 const migrateMedia213=!settings.mediaSplit213;splitMedia213(settings)
 const migrateScreen430=splitScreen430(settings)
 if(knownState125(settings.filters630?.status)===states[2])settings.filters630.status=states[2]
 this.files1=new Map();
 this.vaultIndex=new VaultIndex(this)
 for(const evt of ['modify','delete','rename'])this.registerEvent(this.app.vault.on(evt,(f,old)=>{this.files1.delete(f.path);if(old)this.files1.delete(old)}))
 this.registerEvent(this.app.vault.on('delete',file=>{
  if(this.sync800?.applying?.has(file.path))return
  if(this.settings.syncIds800?.[file.path]){delete this.settings.syncIds800[file.path];this.save()}
  if(this.settings.identity500?.[file.path]){delete this.settings.identity500[file.path];this.save()}
 }))
 this.sync800=new Sync800(this);this.register(()=>this.sync800.stop())
 this.panels=new Set();this.startReaders();this.setupUpdates();schedule143(this);this.register(()=>{this.dead541=true});
 if(migrateMedia213||migrateScreen430)await this.save()
 let day209=date(),timer209
 const rollover209=()=>{
  window.clearTimeout(timer209)
  const now=new Date(),today=date()
  if(day209!==today){day209=today;this.refresh()}
  const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
  timer209=window.setTimeout(rollover209,Math.max(1000,tomorrow-now+250))
 }
 this.registerDomEvent(document,'visibilitychange',()=>{if(!document.hidden)rollover209()})
 this.register(()=>window.clearTimeout(timer209))
 rollover209()
 this.app.workspace.onLayoutReady(async()=>{
  try{await retireExamples2105(this)}catch{new Notice('Não foi possível mover os exemplos à lixeira. Reabra o Obsidian para tentar novamente.')}
  try{await retireRecent314(this)}catch(e){console.error('Phantasmagoria · Navegação',e)}
  try{await updateDocs666(this)}catch{new Notice('Não foi possível atualizar os guias do Sistema.')}
  try{await syncArt271(this.app.vault)}catch{new Notice('Não foi possível atualizar as capas padrão do Sistema.')}
  this.cards230=migrateCards230(this).then(()=>migrate244(this)).then(()=>migrateDateFlags442(this))
  try{await this.cards230}catch{new Notice('Atualização de fichas interrompida. Reabra o Obsidian para tentar novamente e confira o Diagnóstico.',12000)}
  finally{this.cards230=null;this.affinityReady410=true;this.scheduleAffinity410()}
  this.sync800.start().catch(()=>{})
 })

 for(const [id,name,k] of [['new-note','Novo Pensamento','pensamento'],['idea','Nova Ideia','ideia'],['work','Nova Obra','obra']]){
 this.addCommand({id,name,callback:()=>k==='obra'?intake150(this):new Entry(this,k).open()});
 }
 this.addCommand({id:'diagnostic',name:'Diagnóstico',callback:()=>inspectVault(this,()=>this.app.commands.executeCommandById(this.manifest.id+':change-focus'))})
 this.addCommand({id:'copy-session-summary',name:'Copiar Resumo da Sessão',callback:()=>copySession9818(this.app)})
 this.addCommand({id:'import-works',name:'Importar em Lote',callback:()=>intake150(this,true)});
 this.addCommand({id:'quick-entry',name:'Registro Rápido',callback:()=>intake150(this,false,null,null,'',true)})
 this.addCommand({id:'undo-import',name:'Desfazer Importação em Lote',callback:()=>undo150(this)});
 this.addCommand({id:'home',name:'Abrir Diário',callback:()=>this.openNative(this.app.vault.getAbstractFileByPath('Phantasmagoria.md'))});
 this.addCommand({id:'change-focus',name:'Trocar Obra em Foco',hotkeys:[{modifiers:['Mod','Shift'],key:'l'}],callback:()=>{
 const {SuggestModal}=require('obsidian'),core=this
 const works=visible240(this).filter(x=>cultural570(x)&&x.m.type==='work')
 const profiles674=authors177(files177(this))
 const names674=x=>authorsOf(x.m.creator).map(profiles674.display).join(' · ')
 const picker=new class extends SuggestModal{
 getSuggestions(q){return works.filter(x=>matchesText(q,x.m.title||x.f.basename,x.m.creator,names674(x),x.m.volume,x.m.productCode,x.m.isbn))}
 renderSuggestion(x,el){el.createDiv({text:displayTitle252(x)});el.createEl('small',{text:[names674(x),x.m.format].filter(Boolean).join(' · ')})}
 onChooseSuggestion(x){
 core.settings.focus9=x.f.path
 for(const panel of core.panels)panel.focus=x.f.path
 core.save();core.refresh();new Notice('Em foco · '+displayTitle252(x))
 }
 }(this.app)
 picker.setPlaceholder('Trocar obra em foco · título ou autoria');picker.open()
 }})
 this.addCommand({id:'log',name:'Registrar Progresso',hotkeys:[{modifiers:['Mod','Shift'],key:'r'}],checkCallback:checking=>{
 if(checking)return true
 const f=logTarget666(this)
 if(f)openProgress200(this,f,this.meta(f))
 else new Notice('Nenhuma obra disponível para registrar neste contexto.')
 return true}});
 this.addCommand({id:'edit',name:'Editar Ficha',hotkeys:[{modifiers:['Mod','Shift'],key:'e'}],checkCallback:checking=>{
 const f=this.app.workspace.getActiveFile(),kind=f&&this.meta(f).type;
 if(!labelType[kind]||!visible240(this).some(x=>x.f.path===f.path))return false;if(!checking)new Entry(this,kind,f).open();return true}});
 this.registerMarkdownCodeBlockProcessor('phantasmagoria',(src,el,ctx)=>{
 const child=new MarkdownRenderChild(el),panel={el,tab:'Início',limit:this.size,stack:[],sub:'Visão Geral',month:'',homeSource321:ctx.sourcePath};
 child.onunload=()=>{panel.filterAbort313?.abort();clearTimeout(panel.homeTimer291);panel.release24?.();this.releaseHeight24(panel);panel.md?.unload();this.panels.delete(panel)};ctx.addChild(child);this.panels.add(panel);
 el.addClass('ph-home');this.draw(panel);
 // Obsidian may render a fresh code-block element before inserting it into the leaf.
 // Recheck after attachment, even if the original panel was already routed.
 for(const delay of [0,80,250])setTimeout(()=>{if(this.panels.has(panel)&&restoreHomeRoute341(this,panel))this.draw(panel)},delay)
 });
 const refresh=file=>{
  const data=this.sync800?.memory?.get(file?.path)
  if(data?.verified821){delete data.verified821;delete data.stamp821}
  this.refresh()
 }
 for(const evt of ['changed','resolved'])this.registerEvent(this.app.metadataCache.on(evt,refresh));
 this.registerEvent(this.app.vault.on('delete',f=>{
 if(this.sync800?.applying?.has(f.path))return
 if(this.removing821===f.path){
  if(this.settings.artRecent)this.settings.artRecent=this.settings.artRecent.filter(p=>p!==f.path)
  return
 }
 const keep=path=>path!==f.path&&!path?.startsWith(f.path+'/')
 const s=this.settings
 if(!keep(s.focus9))delete s.focus9
 for(const p of this.panels)if(!keep(p.focus))delete p.focus
 if(s.stars12)s.stars12=s.stars12.filter(([path])=>keep(path))
 if(s.artRecent)s.artRecent=s.artRecent.filter(keep)
 remapHome291(s,path=>keep(path)?path:'')
 this.save();refresh()
}));
 this.registerEvent(this.app.workspace.on('active-leaf-change',leaf=>{
  if(leaf?.view?.file?.path!=='Phantasmagoria.md')return
  const gen=this.vaultIndex?.rowGeneration1030??-1,partner=this.settings?.includePartner240===true
  for(const p of this.panels)if(p.dirty24||p.renderedGen1030!==gen||p.renderedPartner1030!==partner)this.queue24(p)
 }));
 this.register(()=>{this.affinityReady410=false;clearTimeout(this.affinityTimer410);clearTimeout(this.timer);for(const p of this.panels){clearTimeout(p.homeTimer291);p.release24?.();this.releaseHeight24(p)}if(this.mountedStyles1030){for(const s of this.mountedStyles1030)s.remove();this.mountedStyles1030.clear()}});
 this.registerEvent(this.app.vault.on('rename',async(file,old)=>{
 const path671=file.path,move=moving671.get(file)
 if(move&&path671===move.tmp)return
 if(move&&old===move.tmp){old=move.old;if(old===path671)return}
 const map=v=>typeof v==='string'&&(v===old||v.startsWith(old+'/'))?path671+v.slice(old.length):v;
 const remapWork=workLinkMapper980(old,path671)
if(this.settings.stars12)this.settings.stars12=this.settings.stars12.map(([p,k])=>[map(p),k]);
 renameLearning410(this.settings.affinityLearning410,old,path671);
 if(this.settings.traits600)for(const owner of ['me','partner']){
  const key=learningKey410(owner,old),dest=learningKey410(owner,path671)
  if(key!==dest&&this.settings.traits600[key]&&!this.settings.traits600[dest]){this.settings.traits600[dest]=this.settings.traits600[key];delete this.settings.traits600[key]}
 }
 if(/^(Obras|Coleções)\/[^/]+\.md$/u.test(old)){
  const ids=this.settings.identity500??={}
  ids[path671]=ids[old]||hash141('ph5|'+old+'|'+(file.stat?.ctime||0)).slice(0,16)
  if(old!==path671)delete ids[old]
 }
 if(file800(old)&&file800(path671)&&old!==path671){
  if(old.startsWith('Autores/')){
   const ids=this.settings.identity500??={}
   ids[path671]=ids[old]||hash141('ph8|'+old+'|'+(file.stat?.ctime||0)).slice(0,16)
   delete ids[old]
  }
  const keys=this.settings.syncIds800
  if(keys?.[old]){keys[path671]=keys[old];delete keys[old]}
 }
 moveDrafts(this.app.vault,map,this.settings);this.settings.focus9=map(this.settings.focus9);for(const item of this.settings.snoozed661||[])item.path=map(item.path);remapHome291(this.settings,map);this.settings.artRecent=this.settings.artRecent?.map(map);this.save();for(const p of this.panels)p.focus=map(p.focus);
 for(const panel of this.panels){panel.path=map(panel.path);panel.focus=map(panel.focus)}
 for(const f of this.app.vault.getMarkdownFiles()){
 const m=this.meta(f)
 if(m.type==='ph-author'&&m.portrait&&map(m.portrait)!==m.portrait)await this.app.fileManager.processFrontMatter(f,a=>{if(a.portrait===m.portrait)a.portrait=map(a.portrait)})
 if(!['work','note','quote','idea','thought','collection'].includes(m.type))continue;
 const art=typeof m.cover==='string'?m.cover.replace(/^!?\[\[|\]\]$/g,''):'';
 if(map(art)!==art)await this.app.fileManager.processFrontMatter(f,a=>{if(a.cover===m.cover)a.cover='[['+map(art)+']]'});
 if(extra22(m).some(a=>map(a.path)!==a.path))await this.app.fileManager.processFrontMatter(f,a=>{
  if(Array.isArray(a.additionalCollections22))for(const link of a.additionalCollections22)if(link?.path)link.path=map(link.path)
 })
 if(map(m.collection)!==m.collection||workLinkChanges980(m,remapWork))
 await this.app.fileManager.processFrontMatter(f,a=>{
  if(a.collection)a.collection=map(a.collection)
  const changes=workLinkChanges980(a,remapWork)
  if(changes)writeWorkLinks980(a,changes)
 })
 }
 this.refresh()
 }));
 }
 rawMeta330(f){
 const fresh=this.sync800?.memory?.get(f.path)
 const a=fresh?.verified821&&fresh.stamp821===stampFile821(f)?clone800(fresh.verified821):this.app.metadataCache.getFileCache(f)?.frontmatter||{};
 const row230={...a,type:({obra:'work',ideia:'idea',pensamento:'thought',quote:'quote',note:'note'})[a.type]||a.type, title:a.title||a.titulo,format:format124(a.format||a.midia),status:normalize(a.status||a.estado,a.format||a.midia),date:a.date||a.data}
 if(row230.type==='work')migrateRatings230(row230)
 return row230}
 meta(f){const m=this.rawMeta330(f);if(m.type==='work'&&paths222(m).length){if(!this.themes330)this.themes330=themeContext330(this.app.vault.getMarkdownFiles().map(f=>({f,m:this.rawMeta330(f)})));resolveThemes330(m,this.themes330)}return m}
 watch24(p){
 const sc=scrollHost24(p.el)
 if(!sc||sc===p.sc24)return
 p.release24?.()
 p.sc24=sc
 const moving=()=>{p.until24=Date.now()+180}
 const blurred=()=>{if(p.dirty24)this.queue24(p)}
 p.el.addEventListener('focusout',blurred)
 sc.addEventListener('scroll',moving,{passive:true})
 const visible=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
 if(entries[0]?.contentRect.width>0&&p.dirty24)this.queue24(p)
 })
 visible?.observe(p.el)
 p.release24=()=>{
 sc.removeEventListener('scroll',moving)
 p.el.removeEventListener('focusout',blurred)
 this.releaseHeight24(p)
 visible?.disconnect()
 clearTimeout(p.wait24)
 p.wait24=null;p.sc24=null;p.dirty24=false
 }
 }
 queue24(p){
 if(!this.panels.has(p))return
 p.dirty24=true
 if(p.wait24!=null)return
 const flush=()=>{
 p.wait24=null
 if(!p.dirty24||!this.panels.has(p)||!p.el.isConnected)return
 const delay=(p.until24||0)-Date.now()
 if(delay>0){p.wait24=setTimeout(flush,delay);return}
 if(p.el.getClientRects&&!p.el.getClientRects().length)return
 const focused=p.el.ownerDocument?.activeElement
 if(focused&&p.el.contains(focused)&&focused.matches?.('input:not([type=button]):not([type=checkbox]),textarea,[contenteditable=true]'))return
 try{this.draw(p)}catch(err){this.releaseHeight24(p);console.error(err);return}
 }
 p.wait24=setTimeout(flush,0)
 }
 releaseHeight24(p){finishScroll24(p,p.hold24,false)}
 scheduleAffinity410(){
 if(!this.affinityReady410)return
 clearTimeout(this.affinityTimer410)
 this.affinityTimer410=setTimeout(()=>{
  if(!this.affinityReady410)return
  try{
   const all=this.rows(),works=view700(all).culture.filter(x=>x.m.type==='work'),groups=all.filter(x=>x.m.type==='collection'),idx=authors177(files177(this))
   const options={...predictionSettings400(this.settings),durationWorks:works,keyOf:idx.key,favoriteAuthorOf:k=>!!this.settings.stars12?.some(([path,kind])=>kind==='ph-author'&&path.startsWith('@autor/')&&idx.key(path.slice(7))===k)}
   const data=predictorData400(works,groups,options),prior=this.settings.affinityLearning410,next=advanceLearning410(data,prior,options)
   if(JSON.stringify(prior)===JSON.stringify(next))return
   this.settings.affinityLearning410=next
   this.save().then(ok=>{if(ok===false){if(this.settings.affinityLearning410===next)this.settings.affinityLearning410=prior;return}if(this.affinityReady410)for(const p of this.panels)if(!p.path&&['Início','Sistema','Recomendado','Estatísticas'].includes(p.tab))this.queue24(p)})
  }catch(e){console.error('Phantasmagoria · Aprendizado',e)}
 },1200)
 }
 refresh(){
 this.vaultIndex?.resetRows()
 this.scheduleAffinity410()
 this.themes330=null
 clearTimeout(this.timer)
 this.timer=setTimeout(()=>{for(const p of this.panels)this.queue24(p)},180)
 }
 rows(){
 if(this.vaultIndex)return this.vaultIndex.rows()
 const all=this.app.vault.getMarkdownFiles().map(f=>({f,m:this.rawMeta330(f)}));this.themes330=themeContext330(all);for(const x of all)resolveThemes330(x.m,this.themes330)
 return all
 .filter(x=>!x.m.phExample161&&['work','thought','idea','collection','note','quote'].includes(x.m.type))
 .sort((a,b)=>String(b.m.date||'').localeCompare(String(a.m.date||''))||b.f.stat.mtime-a.f.stat.mtime);
 }
 save(delays211){
  const write=async()=>{
   try{
    const snapshot=JSON.parse(JSON.stringify(this.settings))
    if(delays211)snapshot.snoozed661=delays211()
    await this.saveData(snapshot)
    try{this.sync800?.onSave(snapshot)}catch{this.sync800?.dirty()}
    const prefs410=JSON.stringify([snapshot.semantic810,snapshot.tasteMode400,snapshot.tasteWeights352,snapshot.themeFavorites30,snapshot.themeAvoided315,snapshot.themeFavoritesPartner31,snapshot.themeAvoidedPartner315,snapshot.stars12?.filter(([,kind])=>kind==='ph-author')])
    if(this.prefs410!==prefs410){this.prefs410=prefs410;this.tasteCache1030=null;this.scheduleAffinity410?.()}
    if(delays211)this.settings.snoozed661=snapshot.snoozed661
    return true
   }catch{new Notice(delays211?'Não foi possível salvar os avisos. Tente novamente.':'Falha ao guardar preferências.');return false}
  }
  const done=this.write211?this.write211.then(write,write):write()
  this.write211=done
  done.then(()=>{if(this.write211===done)this.write211=null})
  return done
 }
 draw(p){
 restoreHomeRoute341(this,p)
 this.watch24(p)
 const sc=p.sc24,context=JSON.stringify([p.tab,p.path,p.sub,p.person160])
 const same=p.scrollView24===context&&!p.seek,prior=p.hold24
 const height=p.el.offsetHeight
 const numeric=p.numericScroll313;delete p.numericScroll313
 const point=same?(numeric?scrollPoint24(p.el,sc):prior&&!prior.cancelled&&prior.sc===sc?prior.point:scrollPoint24(p.el,sc)):null
 if(point&&numeric)point.nearby=[]
 this.releaseHeight24(p)
 p.scrollView24=context
 const ticket=point&&sc?openScroll24(p,sc,point,height):null
 try{return this.drawBody24(p)}catch(err){this.releaseHeight24(p);throw err}
 finally{
  if(ticket&&p.hold24===ticket){
   ticket.ready=true
   if(ticket.pending){if(!ticket.cancelled)restorePoint24(p.el,sc,point)}
   else finishScroll24(p,ticket)
  }
 }
 }
 drawBody24(p){
 clearTimeout(p.homeTimer291);p.homeTimer291=null
 p.dirty24=false
 p.renderedGen1030=this.vaultIndex?.rowGeneration1030??-1
 p.renderedPartner1030=this.settings?.includePartner240===true
 watchPress206(p.el)
 const {el:root,tab}=p;p.filterAbort313?.abort();const filterAbort313=p.filterAbort313=new AbortController();p.md?.unload();p.md=new Component();p.md.load();p.tools?.remove();root.empty();
 const today1030=date()
 let derived1030
 if(this.vaultIndex&&!Object.hasOwn(this,'rows'))derived1030=this.vaultIndex.derived1030(today1030)
 else{
  const scope240=partnerScope240(this),all=scope240.rows.map(x=>{if(x.m.type!=='work'||!series(x.m.format))return x;const status=effectiveSeriesStatus320(x.m,today1030);return status===x.m.status?x:{...x,m:{...x.m,storedStatus320:x.m.status,status}}}),library700=view700(all),editions700=library700.all.filter(x=>x.m.type==='work'),works=library700.culture.filter(x=>x.m.type==='work'),groups=all.filter(x=>x.m.type==='collection'),notes=all.filter(x=>['idea','thought','note','quote'].includes(x.m.type)),indexByPath=new Map(library700.all.map(x=>[x.f.path,x])),panelMembers1032=membersForPanel1032(works),sourceMembers1032=membersForPanel1032(scope240.source)
  const records160=this.app.vault.getMarkdownFiles().filter(f=>f.path.startsWith('Autores/')).map(f=>({f,m:this.meta(f)})).filter(x=>x.m.type==='ph-author'&&x.m.title&&!x.m.phExample161)
  const idx177=authors177(records160),{people,states:authorMarks240,hiddenAuthors:missing240,everybody:authors240}=people240(scope240,records160,idx177,works)
  for(const [k,a] of people){
   const data=presets160.get(name177(a.name)==='maruo suehiro'?'suehiro maruo':k)
   if(data&&!a.f)a.m={...data}
   if(a.m?.presetPhoto&&data&&!a.m.portrait)a.m={...a.m,photo:data.photo,photoLabel:data.photoLabel}
  }
  derived1030={scope240,all,library700,editions700,works,groups,notes,indexByPath,panelMembers1032,sourceMembers1032,records160,idx177,people,authorMarks240,missing240,authors240}
 }
 const {scope240,all,library700,editions700,works,groups,notes,indexByPath,panelMembers1032,sourceMembers1032,records160,idx177,people,authorMarks240,missing240,authors240}=derived1030
 const lookup=path=>indexByPath.get(path),title=displayTitle252;
 const cached=async f=>{
 if(!this.files1||!f.stat)return this.app.vault.cachedRead(f)
 const key=f.stat.mtime+'-'+f.stat.size,old=this.files1.get(f.path)
 if(old?.key===key)return old.src
 const src=await this.app.vault.cachedRead(f)
 if(key===f.stat.mtime+'-'+f.stat.size)this.files1.set(f.path,{src,key})
 if(this.files1.size>1500)this.files1.delete(this.files1.keys().next().value)
 return src
 }

 bindArt1026(this,p,[...works,...editions700],cached,filterAbort313.signal)
 restorePrefs30(this,p,works,groups,p.skipPrefs30);delete p.skipPrefs30
 const saveView30=()=>savePrefs30(this,p,works,groups)
 const set700=library700.by.get(p.path)
 if(p.editionOpened700!==p.path){delete p.editionPath700;p.editionOpened700=p.path}
 const current=set700&&set700===library700.by.get(p.editionPath700)?lookup(p.editionPath700):lookup(p.path)
 if(current&&['work','collection'].includes(current.m.type))root.addEventListener('click',e=>{
  const a=e.target?.closest?.('a.tag');if(!a||!root.contains(a))return
  const t=themeName30(a.textContent||a.getAttribute('href')||'');if(!t)return
  e.preventDefault();e.stopPropagation();openThemeShelf321(this,current,t)
 },{capture:true,signal:filterAbort313.signal})
 const redraw=()=>{if(prefKey30(p)===p.prefKey30)saveView30();p.numericScroll313=true;this.draw(p)}
 const groupThemeCache30=new Map()
 const groupThemes30=x=>{
 if(x?.m.type!=='collection')return themeTags30(x?.m)
 if(!groupThemeCache30.has(x.f.path)){const vs=sourceMembers1032(x.f.path),canonical=lookup(x.f.path)||x,l=groupLength30(vs,canonical.m);groupThemeCache30.set(x.f.path,[...manualThemes30(canonical.m),...(l?[l]:[])])}
 return groupThemeCache30.get(x.f.path)
 }
 const hoverThemes30=(el,x)=>{const names=groupThemes30(x),previous=el.getAttribute('data-theme-tip443');if(previous!==null&&el.getAttribute('title')===previous)el.removeAttribute('title');if(names.length){el.setAttribute('data-theme-tip443',names.join(' · '));el.setAttribute('data-theme-tip-kind902','themes')}else{el.removeAttribute('data-theme-tip443');el.removeAttribute('data-theme-tip-kind902')}return el}
 watchThemeHold443(root,filterAbort313.signal)
 const themeButton30=(host,selected=p.theme30||[],done=names=>{p.theme30=names;p.limit=this.size;redraw()})=>{
 const b=action(host,'tags','Filtrar Temas'+(selected.length?' · '+selected.join(', '):''),()=>themePicker30(this.app,selected,done))
 b.classList.toggle('ph-selected',!!selected.length);b.classList.toggle('active291',!!selected.length);if(selected.length)b.style.setProperty('--toolInk291','#71bba8');b.setAttribute('aria-pressed',String(!!selected.length));return b
 }
 const themeRow30=(host,x)=>{
 const themes=groupThemes30(x),row=host.createDiv({cls:'themeRow30'})
 row.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:6px 0 4px'
 for(const t of themes){const b=row.createEl('button',{text:t});b.type='button';b.style.cssText='color:'+themePalette30[t]+'!important;border:1px solid '+themePalette30[t]+'55!important;background:'+themePalette30[t]+'14!important;border-radius:9px!important;padding:1px 7px!important;min-height:0!important;height:20px!important;width:auto!important;min-width:0!important;font-size:11px!important;box-shadow:none!important';b.onclick=()=>openThemeShelf321(this,x,t)}
 if(!themes.length)row.remove()
 }
 const matches30=(x,q,group)=>(!q&&!p.theme30?.length)||matchThemes30(x?.m,q,p.theme30,group?[...manualThemes30(x.m),...groupThemes30(group).filter(t=>t==='Curto'||t==='Longo')]:groupThemes30(x))

 let slice24=Date.now()
 const yield24=async()=>{
 if(Date.now()-slice24<8)return
 await new Promise(resolve=>setTimeout(resolve,0))
 slice24=Date.now()
 }
 const getTaste1030=(targetWorks=works,todayValue=today1030,bucketKey='default',durationWorks=(scope240.source||works).filter(y=>y.m.type==='work'))=>{
  const canCache=!!(this.vaultIndex&&!Object.hasOwn(this,'rows'))
  const s=this.settings
  const key=canCache?JSON.stringify([this.vaultIndex.rowGeneration1030,scope240.include,todayValue,bucketKey,s.tasteMode400,s.tasteWeights352,s.themeFavorites30,s.themeAvoided315,s.themeFavoritesPartner31,s.themeAvoidedPartner315,s.stars12?.filter(([,k])=>k==='ph-author')]):''
  const cache=canCache?(this.tasteCache1030??=new Map()):null
  const hit=cache?.get(bucketKey)
  if(hit&&hit.key===key&&hit.semantic===s.semantic810&&hit.learning===s.affinityLearning410)return hit.value
  const value=tasteProfile400(targetWorks,groups,{durationWorks,keyOf:idx177.key,favoriteAuthorOf:k=>!!favorite({f:{path:'@autor/'+k},m:{type:'ph-author'}}),...predictionSettings400(s),...(todayValue?{today:todayValue}:{})})
  if(cache){if(cache.size>=6)cache.clear();cache.set(bucketKey,{key,semantic:s.semantic810,learning:s.affinityLearning410,value})}
  return value
 }
 const go=(t,path,ongoing=false,override)=>{saveView30();clearHomeRoute341(this,p);
 if(!path)initialDashboard341(this,p,t,works,groups,{ongoing,override})
 else{delete p.person160;p.stack.push({tab:p.tab,path:p.path,sub:p.sub});Object.assign(p,{tab:t,path,sub:'Visão Geral',limit:this.size,scrollView24:null})}
 this.draw(p);if(!path)saveView30()
 if(p.sc24&&p.sc24.scrollTop>0){p.sc24.scrollTop=Math.max(0,p.sc24.scrollTop+root.getBoundingClientRect().top-p.sc24.getBoundingClientRect().top)}};
 const open=x=>this.openNative(x.f),create=(k,parent)=>k==='collection'&&!parent?intake150(this,false,null,null,'',false,true):k==='obra'&&!parent?intake150(this):manual1517(this,k,parent,null);;
 const locate=async(x,rec,review)=>{
 await open(x)
 if(!this.readers||(!rec&&!review))return
 for(let i=0;i<20;i++){
 const reader=[...this.readers.values()].find(r=>r.path===x.f.path)
 if(reader){reader.sub='Visão Geral';reader.seek=review?'review':rec.data.id||rec.index;this.draw(reader);break}
 await new Promise(r=>setTimeout(r,75))
 }}
 const reveal=(node,id)=>{if(id!=null&&p.seek===id){delete p.seek;node.addClass('v-highlight');const owner=p.md;setTimeout(()=>{if(p.md===owner&&node.isConnected){this.releaseHeight24(p);node.scrollIntoView?.({block:'center'})}},90)}}

 const icon=(e,key,color)=>{const i=e.createEl('span',{cls:'ph-icon'});i.style.color=color;setIcon(i,key);
 if(color&&color!=='currentColor'&&key!=='arrow-up-right')e.style.setProperty('--ph-ink',color)};
 const action=(bar,key,label,fn)=>{const b=button(bar,'',fn);b.addClass('ph-action');if(key==='pencil')b.addClass('p7-pencil');icon(b,key,'currentColor')
 quiet657(b,label)
 if(key==='star')b.style.setProperty('--ph-ink','#e1b767')
 if(key==='sliders-horizontal')b.style.setProperty('--ph-ink','var(--note-tone,var(--tone,#71bba8))')
 return b};
 const P='#b58af9',G='#71bba8',B='#83a7d4',Y='#e1b767',R='#ef80ad',L='#a4c47a';
 const kinds={work:['book-open',P,'Obra'],collection:['library',L,'Coleção'],idea:['lightbulb',Y,'Ideia'],thought:['pen-tool',R,'Pensamento'],note:['sticky-note',B,'Anotação'],quote:['quote',G,'Citação']};
 const mediaIcons=media620
 const stamp=d=>String(d||'').split('-').reverse().join('/');
 const emblem10=(group,vs=panelMembers1032(group.f.path))=>{
 const [key,c]=mediaIcons[collectionMedia213(group.m,vs)]||['library',L];return [key,c]
 };
 const grid=(two=false)=>root.createDiv({cls:two?'ph-tiles ph-two':'ph-tiles'});
 const tile=(host,name,detail,key,color,fn)=>{
 const b=host.createEl('button',{cls:'ph-tile'});b.type='button';b.onclick=fn;icon(b,key,color);
 const lines=b.createDiv();lines.createEl('strong',{text:name});lines.createEl('small',{text:detail});return b};
 const item=(host,x)=>{const m=x.m,[key,color]=m.type==="collection"?emblem10(x):mediaTone213(m)||kinds[m.type];gray160(tile(host,title(x),m.type==='work'?[present(m.format),progress(m)?mark(progress(m).n,m.total,unit(m.format),m.season):statusText(m)].join(' · '):m.type==='collection'?((vs)=>count215(vs.length,animeGroup215(m,vs)))(panelMembers1032(x.f.path)):kinds[m.type][2]+' · '+stamp(m.date),key,color,()=>open(x)),x)};
 const bar=(host=root)=>{const b=host.createDiv({cls:'ph-bar'});for(const k of ['input','change','click'])b.addEventListener(k,()=>queueMicrotask(()=>{if(prefKey30(p)===p.prefKey30)saveView30()}));return b};
 const mediaStrip252=(chosen,caption,allLabel,change)=>{
  const strip=bar(root.createDiv({cls:'mediaFrame347'}))
  strip.addClass('authorShelves1713')
  strip.addClass('shelfTabs21')
  strip.setAttribute('role','group');quietField657(strip,caption)
  mediaButtons346(strip,chosen,change,fn=>action(strip,'layout-grid',allLabel,fn))
 }
 const filterFields252=(filters,fields,defaults,orderKey,favoriteKey)=>{
  filters.addClass('shelfFields21')
  for(const [key,label,choices] of fields){
   if(key===scope18(tab)||key===favoriteKey)continue
   const sel=filters.createEl('select');quietField657(sel,label);sel.addClass('p8-'+label)
   for(const [i,choice] of choices.entries()){
    const [value,text]=pair630(choice)
    sel.createEl('option',{value,text:!i&&key!==orderKey?present(label):present(text)})
   }
   sel.value=p[key]
   sel.onchange=()=>{
    p[key]=sel.value;p.limit=this.size
    if(key==='status')p.finished=''
    redraw()
   }
   tint633(sel,defaults[key])
  }
  filters.style.setProperty('--fields21',String(filters.childElementCount))
 }
 const filterBase211=()=>restored211(tab,p,this.settings,works,groups)
 const clear175=(host)=> {
 host.addClass('filterWide313')
 const reset=action(host,'rotate-ccw','Restaurar Filtros',()=>{delete p.use700;resetFilters313(this,p,works,groups);redraw()})
 const sync=()=>{
  const base=resetState313(tab,p,this.settings,works,groups)
  const dirty=!!p.use700||Object.keys(base).some(k=>JSON.stringify(p[k]??(Array.isArray(base[k])?[]:typeof base[k]==='boolean'?false:base[k]===null?null:''))!==JSON.stringify(base[k]))
  reset.classList.toggle('active291',dirty);reset.setAttribute('data-filter-dirty313',String(dirty))
 }
 sync()
 for(const event of ['input','change'])root.addEventListener(event,sync,{signal:filterAbort313.signal})
 }
 const list=(name,rows,plus,cap=p.limit,poster=null)=>{
 const h=section3(root,name);if(plus)action(h,'plus','Adicionar',plus);
 const host=poster?root.createDiv({cls:'ph-grid'}):grid();for(const x of rows.slice(0,p.expanded===name?rows.length:cap))(poster||item)(host,x);
 if(!rows.length)root.createEl('p',{text:'Nenhum registro por aqui ainda.'});
 if(rows.length>cap)more254(root,()=>{p.expanded=p.expanded===name?'':name;redraw()},p.expanded===name)
 };
 const notePicker=(f,rec=null)=>{if(!f)return new Entry(this,'thought').open();const dlg=new Modal(this.app);dlg.titleEl.setText('Novo Registro');const host=dlg.contentEl.createDiv({cls:'ph-tiles ph-two'});
 for(const k of ['note','quote']){const [key,color,label]=kinds[k];tile(host,label,({thought:'Texto Pessoal',idea:'Inspiração',note:'Comentário',quote:'Trecho'})[k],key,color,()=>{dlg.close();new Entry(this,k,null,f,rec).open()})}dlg.open()};
 const addMenu201=()=>{
  const box=new Modal(this.app)
  box.titleEl.setText('Adicionar')
  const host=box.contentEl.createDiv({cls:'ph-tiles ph-two add201'})
  const option=(name,detail,key,color,run)=>tile(host,name,detail,key,color,()=>{
   box.close()
   run()
  })
  option('Obra','Cadastrar na estante','book-open',P,()=>create('obra'))
  option('Registro Rápido','Conclusão ou ChatGPT','check-circle',G,()=>intake150(this,false,null,null,'',true))
  option('Coleção','Reunir obras','library',L,()=>create('collection'))
  option('Autor','Criar uma ficha','user-plus',B,()=>editAuthor160())
  option('Pensamento','Escrever livremente','pen-tool',R,()=>create('pensamento'))
  option('Ideia','Guardar inspiração','lightbulb',Y,()=>create('ideia'))
  box.open()
 }
 const norm9=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  let lookupTags940
  const fits=(x,q,extras=false,group)=>{
  if(!q&&!p.theme30?.length)return true
    if(!matches30(x,q,group))return false
    const term=queryThemes30(q).text.trim()
    if(!term)return true
    const labels=(lookupTags940??=tagLookup940(works,groups,this.settings.semantic810||{}))(x)
    if(/^tag:/i.test(term))return tagOnly940(term.slice(4),labels)
    return matchesText(term,...labels,title(x),x.m.creator,authorsOf(x.m.creator).map(display674).join(' '),x.m.format,x.m.platform,x.m.volume,x.m.productCode,x.m.isbn,x.m.publisher,x.m.language,x.m.translation700,x.m.credits700,x.m.asin,x.m.issn,x.m.release,x.m.aliases,x.m.original,lookup(x.m.collection)?.m.title,...(extras?extra22(x.m).map(a=>lookup(a.path)?.m.title):[]));
  }
 const search9=(host,name,val='')=>{const e=host.createEl('input',{cls:'p9-search'});e.type='search';e.placeholder=present(name);e.value=val;
 const d=host.createEl('datalist');d.style.display='none';d.id='theme30-'+(++labelId657);e.setAttribute('list',d.id)
 e.addEventListener('input',()=>{d.empty();const m=e.value.match(/#([\p{L}-]*)$/u);if(m)for(const t of themeNames30.filter(t=>norm30(t).startsWith(norm30(m[1]))))d.createEl('option',{value:e.value.slice(0,m.index)+'#'+norm30(t),text:t})});return e};
 const media123=(host,key,repaint)=>{
 const format=x=>screenLabel21((x.m.type==='work'?x:lookup(x.m.work))?.m||{})||''
 const options=['Formatos',...Array.from(new Set(works.map(format).filter(Boolean))).sort((a,b)=>a.localeCompare(b,'pt-BR')),'Sem Obra']
 const field=key+'Format',order=key+'Order'
 const select=choose9(host,'Formato da Obra',options,options.includes(p[field])?p[field]:options[0],v=>{p[field]=v;p.limit=this.size;repaint()},field)
 select.addClass('format123')
 const wrap=host
 const modes=['Mais Recentes','Mais Antigos','Por Formato']
 const sort=choose9(wrap,'Ordenar',modes,modes.includes(p[order])?p[order]:modes[0],v=>{p[order]=v;p.limit=this.size;sync();repaint()},order)
 function sync(){
 sort.addClass('order126')
 sort.removeAttribute('title')
 }
 sync()
 return rows=>{
 const filtered=rows.filter(({x})=>select.value===options[0]||select.value===(format(x)||'Sem Obra'))
 if(sort.value===modes[1])filtered.reverse()
 if(sort.value===modes[2])filtered.sort((a,b)=>(key==='timeline'&&String(b.d).localeCompare(String(a.d)))||(!format(a.x))-(!format(b.x))||format(a.x).localeCompare(format(b.x),'pt-BR'))
 return filtered
 }
 }
 const choose9=(host,name,opts,value,change,key)=>{const e=host.createEl('select');quietField657(e,name);for(const opt of opts)e.createEl('option',{text:present(opt),value:opt});e.value=value;e.onchange=()=>change(e.value);const k=key||{'Ordenar Autores':'order160','Tipo':'dt9','Eventos':'kind9'}[name]
 const pref=scoped18(tab,this.settings.filters630||{},p[scope18(tab)])?.[k]
 tint633(e,opts.includes(pref)?pref:opts[0]);return e};
const dialog=(name)=>{
 const d=new Modal(this.app);d.titleEl.setText(name);d.contentEl.addClass('ph-home');d.contentEl.addClass('echo-box');d.open();return d
}
const vault160=this.app.vault
if(!scope240.include)for(const field of ['author126','groupAuthor252'])if(p[field]&&authorMarks240.get(idx177.key(p[field]))==='full')p[field]=''
const show240=async on=>partnerSwitch240(this,on,p)
const mark240=x=>!scope240.include?'':x.m.type==='ph-author'?authorMarks240.get(idx177.key(x.f.path.slice(7))):
 scope240.full.has(x.f.path)?'full':''
const hidden240=!!p.path&&!scope240.include&&(scope240.full.has(p.path)||missing240.has(p.path))
const display674=name=>people.get(idx177.key(name))?.name||name
function byline626(host,names,compactApp=null){
 const creators=new Map()
 for(const name of names){
  const key=idx177.key(name)
  if(!creators.has(key))creators.set(key,name)
 }
 if(!creators.size)return
 const by=host.createDiv({cls:'by626'})
 by.setAttribute('role','group')
 quietField657(by,'Autoria')
 const links=Array.from(creators.values(),name=>{
  const link=button(by,display674(name),()=>profile(name))
  link.addClass('author626')
  overflowHint1031(link,link.textContent)
  return link
 })
 if(compactApp&&links.length>1){
  by.addClass('compactBy295')
  const showAll=()=>{
   const d=new Modal(compactApp),c=d.contentEl
   utility618(d);d.modalEl.addClass('authorsModal295');d.titleEl.setText('Autorias')
   c.createEl('style',{text:`
    .modal.authorsModal295{width:min(380px,calc(100vw - 24px))!important;max-width:calc(100vw - 24px)!important}
    .authorsModal295 .authorList295{display:flex;flex-direction:column;max-height:min(60dvh,420px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--background-modifier-border);border-radius:7px}
    .authorsModal295 .authorList295 button.pd-control{display:flex!important;justify-content:flex-start;min-height:35px!important;border:0!important;border-bottom:1px solid var(--background-modifier-border)!important;border-radius:0!important;color:#71bba8!important;text-align:left;padding:7px 11px!important}
    .authorsModal295 .authorList295 button.pd-control:last-child{border-bottom:0!important}
    .authorsModal295 .authorList295 button.pd-control:is(:hover,:focus-visible,:active){color:#96d6c6!important;background:#71bba810!important}
   `})
   const list=c.createDiv({cls:'authorList295'})
   for(const name of creators.values())button(list,display674(name),()=>{d.close();profile(name)})
   d.open()
  }
  const more=button(by,'+'+links.length,showAll)
  more.addClass('moreAuthors295');more.setAttribute('aria-haspopup','dialog')
  let lastWidth=-1,observer
  function fit(force=false){
   if(!by.isConnected){observer?.disconnect();return}
   const width=by.getBoundingClientRect().width
   if(!width||!force&&Math.abs(width-lastWidth)<.25)return
   lastWidth=width
   for(const b of links){b.hidden=false;b.classList.remove('limited295','divider261')}
   more.hidden=false
   const sizes=links.map(b=>Math.max(b.getBoundingClientRect().width,creditMeasure1030(b)(b.textContent)+18))
   const total=sizes.reduce((a,b)=>a+b,0)
   let visible=links.length
   if(total>width+.01){
    for(visible=links.length-1;visible>0;visible--){
     more.setText('+'+(links.length-visible))
     if(sizes.slice(0,visible).reduce((a,b)=>a+b,0)+more.getBoundingClientRect().width<=width+.01)break
    }
   }
   more.setText('+'+(links.length-visible))
   if(visible<links.length)more.setAttribute('aria-label',links.slice(visible).map(b=>b.textContent).join(' · ')+' · Ver todas as autorias')
   else more.removeAttribute('aria-label')
   more.hidden=visible===links.length
   links.forEach((b,i)=>{b.hidden=i>=visible;b.classList.toggle('divider261',i>0&&i<visible)})
  }
  fit(true)
  if(typeof ResizeObserver!=='undefined'){
   observer=new ResizeObserver(()=>fit());observer.observe(by)
   p.md.register?.(()=>observer.disconnect())
  }else queueMicrotask(()=>fit(true))
  by.ownerDocument.fonts?.ready.then(()=>fit(true)).catch(()=>{})
  return
 }
 if(links.length===1)return
 // Desenhe a divisória somente onde dois nomes compartilham a mesma linha.
 const align=()=>{
  const centers=links.map(b=>b.offsetTop+b.offsetHeight/2)
  links.forEach((b,i)=>b.classList.toggle('divider261',i>0&&Math.abs(centers[i]-centers[i-1])<2))
 }
 if(typeof ResizeObserver==='undefined'){queueMicrotask(align);return}
 const observer=new ResizeObserver(align)
 observer.observe(by)
 for(const link of links)observer.observe(link)
 p.md.register?.(()=>observer.disconnect())
}
const photo160=async url=>{
 const cache=this.photos160??=new Map()
 if(!cache.has(url))cache.set(url,fetchCoverURL(url).catch(e=>{cache.delete(url);throw e}))
 return cache.get(url)
}


const authorId=a=>folded(a.m?.creatorKey||a.name)
const authorFile=a=>({f:{path:'@autor/'+authorId(a)},m:{type:'ph-author'}})
const profile=async name=>{
 if(idx177.review(name))return new Notice('Confira a autoria no Diagnóstico antes de abrir o perfil.')
 const key=idx177.key(name),a=people.get(key)
 if(!a)return
 if(a.f)return this.openNative(a.f)
 const busy=this.opening161??=new Set()
 if(busy.has(key))return
 busy.add(key)
 try{
 const v=vault160,path='Autores/'+clean(a.name)+'.md'
 if(!clean(a.name))throw Error('Confira o nome da autoria.')
 if(!await v.adapter.exists('Autores'))await v.createFolder('Autores')
 let f=v.getAbstractFileByPath(path)
 if(f){
 const m=splitDoc(await v.read(f)).m
 if(m.type!=='ph-author'||folded(m.creatorKey||m.title)!==key)throw Error('Já existe outra ficha com esse nome.')
 }else{
 const {photo,...data}=a.m||{}
 await v.create(path,writeDoc({...data,type:'ph-author',title:a.name,creatorKey:key,...(a.books?.some(w=>!cultural570(w))?{organization:true}:{}),presetPhoto:!!photo},''))
 queue666(this,{creator:a.name})
 f=v.getAbstractFileByPath(path)
 }
 if(!f)throw Error('Aguarde a sincronização da ficha.')
 a.f=f
 await this.openNative(f)
 }catch(e){new Notice(e.message)}finally{busy.delete(key)}
}
const markedTitle240=(host,x)=>{
 const badge=host&&partnerBadge240(host,mark240(x))
 if(badge){badge.addClass('inline240');host.prepend(badge)}
}
const gray160=(card,x)=>{hoverThemes30(card,x);
 if(card.matches('.ph-tile'))markedTitle240(card.querySelector('strong'),x)
 if(x?.m.type==='work')return applyShade206(card,shade206(x.m,date(),lookup(x.m.collection)?.m))
 if(x?.m.type==='collection')return applyShade206(card,collectionShade206(lookup(x.f.path)?.m||x.m,panelMembers1032(x.f.path)))
 return card
}
const toggle160=(host,key)=>{
 const b=action(host,'star','Favoritos',()=>{p[key]=!p[key];p.limit=this.size;redraw()})
 b.setAttribute('aria-pressed',String(!!p[key]))
 if(p[key])b.addClass('ph-selected')
}
if(!hasPanelStyle1030(root.ownerDocument,'core'))mountPanelStyle1030(this,root.ownerDocument,'core',{/* root.createEl('style' */text:`

.ph-home.ph-home .p11-feature{--oracleStep313:26px;--oracleEdge313:2px}
.ph-home.ph-home .p11-feature button.ph-action.oracle121{
 width:var(--oracleStep313)!important;height:32px!important;min-width:var(--oracleStep313)!important;max-width:var(--oracleStep313)!important;
 min-height:32px!important;max-height:32px!important;right:var(--oracleEdge313)!important;
 display:grid!important;place-items:center!important;background:transparent!important;overflow:visible!important}
.ph-home.ph-home .p11-feature button.oracle121:after{inset:-4px 0;pointer-events:auto}
.ph-home.ph-home .p11-feature button.oracle121 .ph-icon{
 width:20px;height:20px;display:grid;place-items:center;background:var(--background-primary,#101010);border-radius:5px;position:relative;left:auto;right:auto}
.ph-home.ph-home .p11-feature button.oracle121:is(:hover,:focus-visible,:active) .ph-icon{background:var(--background-secondary,#202020)}
.ph-home.ph-home .p11-feature button.oracle121:focus-visible .ph-icon{outline:1px solid currentColor;outline-offset:1px}
.ph-home.ph-home .p11-feature button.oracle121.oraclePicker206{right:calc(var(--oracleEdge313) + 2 * var(--oracleStep313))!important;color:var(--picker206)!important;--ph-ink:var(--picker206)}
.ph-home.ph-home .p11-feature button.oracle121.oracleTags311{right:calc(var(--oracleEdge313) + var(--oracleStep313))!important}
.ph-home .p11-feature button.oraclePicker206 .ph-icon>svg{display:block;pointer-events:none}
.ph-home.ph-home .p11-feature button.oracle121.oracleTags311{--ph-ink:#83a7d4;color:#83a7d4!important}
.ph-home.ph-home .p11-feature button.oracle121.oracleTags311:is(:hover,:focus-visible,:active,[aria-pressed="true"]){--ph-ink:#b5d0f2;color:#b5d0f2!important}
.ph-home.ph-home .p11-feature button.oracle121.oracleTags311[aria-pressed="true"] .ph-icon{box-shadow:inset 0 0 0 1px #83a7d477;background:color-mix(in srgb,#83a7d4 12%,var(--background-primary,#101010))}
.ph-home.ph-home .p11-feature.mutedFocus206:not(:hover:not(.touchShade206),:has(:focus-visible),:active,.press206)>.p9-book,
.ph-home.ph-home .p11-feature.mutedFocus206:not(:hover:not(.touchShade206),:has(:focus-visible),:active,.press206)>.p11-info>.p11-author>span:first-child,
.ph-home.ph-home .p11-feature.mutedFocus206:not(:hover:not(.touchShade206),:has(:focus-visible),:active,.press206):before{filter:grayscale(var(--focus-gray206,1))!important}
@container (max-width:270px){.ph-home.ph-home .p11-feature .p11-info .p11-actions{left:3px!important}}
.ph-home .p11-feature{--ph-ink:var(--hue)}
.ph-home.ph-home .p11-feature:is(:hover,:focus-within) button.p9-book{box-shadow:0 7px 16px #0009!important;filter:none!important;border:0!important}
@media(prefers-reduced-motion:no-preference) and (any-pointer:fine){
.ph-home .p11-feature button.p9-book{transition:transform 300ms cubic-bezier(.22,.68,.26,1),rotate 280ms ease!important;rotate:0deg}
.ph-home .p11-feature:hover button.p9-book{transform:translateY(-3%) scale(1.075);animation:wave164 680ms ease-in-out -340ms infinite alternate}
}
.ph-home .p11-feature:hover:before{border-color:color-mix(in srgb,var(--hue) 65%,transparent)}
.ph-home .bio160 .p7-caption button{--ph-ink:var(--tone)}
.ph-home.ph-journal .ph-prose{--ph-ink:var(--note-color)}
.ph-home .seasons17{display:grid;gap:18px;margin:0 0 18px;padding-top:5px}
.ph-home .seasons17 .seasonCard230{position:relative;min-width:0}
.ph-home .seasons17 .seasonCard230 button.pd-control.seasonRate230{
 --ph-ink:#e1b767;display:grid!important;place-items:center;position:absolute;z-index:2;right:39px;top:0;transform:translateY(-50%);
 width:86px!important;min-width:0!important;height:30px!important;min-height:30px!important;max-height:30px!important;
 border:0!important;box-shadow:none!important;margin:0!important;padding:0!important;background:transparent!important;cursor:pointer;touch-action:manipulation}
.ph-home .seasonCard230 .seasonRate230 .ph-stars{flex-wrap:nowrap;gap:0!important;margin:0!important;padding:0 3px;background:var(--background-primary,#101010);line-height:1;border-radius:5px;pointer-events:none}
.ph-home .seasonCard230 .seasonRate230 .ph-stars span{font-size:13px!important;filter:drop-shadow(0 1px 1px #0008)}
.ph-home .seasonCard230 .seasonRate230.unrated230 .ph-stars span{filter:grayscale(1) brightness(1.25)}
.ph-home .seasonCard230 .seasonRate230:is(:hover,:focus-visible) .ph-stars span{filter:brightness(1.3)}
.ph-home .seasonCard230 .seasonRate230:focus-visible .ph-stars{outline:1px solid var(--ph-ink);outline-offset:2px}

.ph-home .ph-section button.sync18{grid-area:1/3;justify-self:end;z-index:1;background:var(--background-primary)!important}
.ph-home .ph-section button.pd-control.sync18{width:24px!important;height:24px!important;min-height:24px!important;min-width:24px!important;max-height:24px!important;padding:0!important;display:grid;place-items:center;border:0!important;box-shadow:none!important;position:relative;color:var(--text-muted)!important}
.ph-home .ph-section button.sync18::after{content:"";position:absolute;inset:-5px}
.ph-home .ph-section button.sync18 svg{width:14px!important;height:14px!important;stroke:currentColor}
.ph-home .ph-section button.sync18:is(:hover,:focus-visible){color:#71bba8!important}
.ph-home .seasons17 details.season17>summary:has(.rail19:is(:hover,:focus-within)){background:transparent!important;box-shadow:none!important}
.ph-home .season17 .rail19{display:grid;justify-items:center;position:relative;cursor:pointer}
.ph-home .season17 .rail19::before{content:"";position:absolute;inset:10% auto 10% 0;width:1px;background:color-mix(in srgb,var(--t) 25%,transparent)}
.ph-home .seasons17 details.season17>summary .rail19 button.pd-control{
 color:var(--t)!important;background:transparent!important;border:0!important;box-shadow:none!important;cursor:pointer;margin:0!important;
 width:32px!important;height:32px!important;min-height:32px!important;max-height:32px!important;padding:0!important;display:grid!important;place-items:center
}
.ph-home .seasons17 .season17 .rail19 button.editSeason20 svg{width:13px!important;height:13px!important;stroke-width:1.8}
.ph-home .season17 .line17>span:last-child{margin-inline-start:auto}
.ph-home .season17 .rail19 button svg{display:block;width:18px!important;height:18px!important;stroke:currentColor}
.ph-home .season17 .rail19 button:is(:hover,:active) svg{filter:saturate(1.4) brightness(1.2)}
.ph-home .season17 .rail19 button:focus-visible{outline:1px solid var(--t)!important;outline-offset:-2px}
.ph-home .seasons17 details.season17{--t:#9486bd;border:1px solid var(--line,#38363d);border-radius:10px;overflow:hidden;margin:0;padding:0;background:linear-gradient(105deg,color-mix(in srgb,var(--t) 11%,transparent),transparent 82%)}
.ph-home .seasons17 details.finished{--t:#71bba8}
.ph-home .seasons17 details.watching{--t:#b58af9;border-color:color-mix(in srgb,var(--t) 48%,transparent)}
.ph-home .season17>summary{cursor:pointer;display:grid;grid-template-columns:40px minmax(0,1fr) 34px;gap:clamp(6px,1.5cqw,12px);align-items:center;padding:4px 1px 4px 15px;list-style:none;color:var(--text-normal)}
.ph-home .season17>summary::-webkit-details-marker{display:none}
.ph-home .season17>summary::before{display:none}
.ph-home .number17{display:grid;place-items:center;min-height:40px;border:1px solid color-mix(in srgb,var(--t) 38%,transparent);color:var(--t);border-radius:7px;font-size:13px;font-weight:600;letter-spacing:.04em}
.ph-home .line17,.ph-home .by17{display:flex;align-items:center;gap:4px 12px;flex-wrap:wrap;color:var(--text-muted);font-size:12px;font-variant-numeric:tabular-nums}
.ph-home .line17{justify-content:space-between}
.ph-home .season17 .line17{gap:4px;justify-content:flex-start}
.ph-home .season17 .ep17{grid-template-columns:46px minmax(0,1fr) 16px}

.ph-home :is(.line17,.by17) strong{color:var(--text-normal);font-size:14px}
.ph-home .track17{height:4px;margin-top:8px;background:#8883;border-radius:4px;overflow:hidden;-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(var(--step,110%) - 2px),transparent 0 var(--step,110%))}
.ph-home .track17>div{height:100%;background:var(--t)}
.ph-home .episodes17{display:grid;gap:0;margin:0 15px 12px;font-size:13px;color:var(--text-muted)}
.ph-home .ep17{display:grid;grid-template-columns:46px 1fr 16px;align-items:center;gap:7px;overflow-wrap:anywhere;border-top:1px solid var(--line,#333);padding:9px 0}
.ph-home .ep17>span:first-child{font-size:11px;font-variant-numeric:tabular-nums}
.ph-home .ep17>span:nth-child(2){color:var(--text-normal)}
.ph-home .seasons17 .ep17>button.pd-control{justify-self:center;display:grid;place-items:center;width:36px!important;height:36px!important;min-height:36px!important;margin:-9px 0!important;padding:0!important;background:transparent!important;border:none!important;box-shadow:none!important;color:inherit!important;cursor:pointer}
.ph-home .seasons17 .ep17.seen>button.pd-control{color:#71bba8!important}
.ph-home .ep17 button:is(:hover,:focus-visible) svg{stroke:#71bba8}
.ph-home .ep17.next{color:#b58af9}
.ph-home .ep17 svg{display:block;width:15px;height:15px}
.ph-home .seasons17{container:season322 / inline-size;gap:17px}
.ph-home.ph-home .seasons17 details.season17{--t:var(--media322,#65c9e6);border-color:color-mix(in srgb,var(--media322) 25%,var(--background-modifier-border));background:linear-gradient(110deg,color-mix(in srgb,var(--media322) 9%,transparent),transparent 72%)}
.ph-home.ph-home .seasons17 details.season17.watching{border-color:color-mix(in srgb,var(--media322) 55%,var(--background-modifier-border))}
.ph-home.ph-home .seasons17 details.season17.finished{--t:#71bba8;border-color:color-mix(in srgb,#71bba8 45%,var(--background-modifier-border))}
.ph-home.ph-home .seasons17 details.season17.announced322{border-color:color-mix(in srgb,var(--media322) 26%,var(--background-modifier-border));background:linear-gradient(110deg,color-mix(in srgb,var(--media322) 5%,transparent),transparent 70%)}
.ph-home .season17>summary{padding:8px 2px 8px 14px;gap:9px}
.ph-home .season17 .number17{background:color-mix(in srgb,var(--media322) 9%,transparent);border-color:color-mix(in srgb,var(--media322) 38%,transparent);color:var(--media322)}
.ph-home .seasonSummary322{display:grid;min-width:0;gap:3px}
.ph-home .seasonSummary322 .line17{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px;min-width:0}
.ph-home .seasonSummary322 .line17 strong{font-size:14px;color:var(--text-normal);min-width:0;overflow-wrap:anywhere}
.ph-home .seasonSummary322 .seasonCount322{font-size:11px;white-space:nowrap;color:var(--text-normal);font-variant-numeric:tabular-nums}
.ph-home .seasonSummary322 .seasonPremiere322{display:flex;align-items:center;gap:5px;color:var(--media322);font-size:11px;font-weight:500;font-variant-numeric:tabular-nums;line-height:1.25}
.ph-home .seasonCalendar322,.ph-home .seasonCalendar322 svg{display:grid;place-items:center;width:13px;height:13px;flex:none}
.ph-home .seasonSummary322 .track17{margin-top:2px}
.ph-home .seasons17 .episodes17{margin:0 12px 10px;padding-top:2px;color:var(--text-normal)}
.ph-home.ph-home .seasons17 .ep17{display:grid!important;grid-template-columns:54px minmax(0,1fr) minmax(74px,auto) 32px!important;gap:8px;align-items:center;padding:4px 3px;min-height:34px;border-top:1px solid color-mix(in srgb,var(--media322) 13%,var(--background-modifier-border));overflow-wrap:normal}
.ph-home.ph-home .seasons17 .ep17:not(.dated322){grid-template-columns:54px minmax(0,1fr) 32px!important}
.ph-home .seasons17 .episodeNumber322{font-size:11px;font-weight:500;color:var(--media322);font-variant-numeric:tabular-nums;white-space:nowrap}
.ph-home .seasons17 .episodeTitle322{font-size:12.5px;font-weight:400;color:var(--text-normal);min-width:0;overflow-wrap:anywhere;line-height:1.35}
.ph-home .seasons17 .episodeDate322{font-size:11px;color:color-mix(in srgb,var(--media322) 58%,var(--text-normal));font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
.ph-home .seasons17 .ep17.next{background:color-mix(in srgb,var(--media322) 10%,transparent);border-radius:5px;border-color:color-mix(in srgb,var(--media322) 23%,transparent)}
.ph-home .seasons17 .ep17.next .episodeTitle322{font-weight:600;color:var(--media322)}
.ph-home .seasons17 .ep17.seen .episodeNumber322{color:#71bba8}
.ph-home .seasons17 .ep17.announced322 .episodeTitle322{color:var(--text-muted)}
.ph-home .seasons17 .ep17.announced322 .episodeDate322{color:var(--media322)}
.ph-home.ph-home .seasons17 .ep17>button.pd-control{margin:0!important;min-width:32px!important;width:32px!important;height:32px!important;min-height:32px!important;color:color-mix(in srgb,var(--media322) 72%,var(--text-muted))!important}
.ph-home.ph-home .seasons17 .ep17.seen>button.pd-control{color:#71bba8!important}
.ph-home.ph-home .seasons17 .ep17>button.pd-control:disabled{color:var(--text-muted)!important;opacity:.42;cursor:default}
@container season322 (max-width:390px){
 .ph-home.ph-home .seasons17 .ep17,.ph-home.ph-home .seasons17 .ep17:not(.dated322){grid-template-columns:44px minmax(0,1fr) 32px!important;gap:2px 6px;padding-block:5px}
 .ph-home .seasons17 .ep17.dated322 .episodeNumber322{grid-area:1/1/3/2;align-self:center}
 .ph-home .seasons17 .ep17.dated322 .episodeTitle322{grid-area:1/2}
 .ph-home .seasons17 .ep17.dated322 .episodeDate322{grid-area:2/2;text-align:left;font-size:10px}
 .ph-home .seasons17 .ep17.dated322>button.pd-control{grid-area:1/3/3/4;align-self:center}
}
.ph-home .reader17{position:relative;box-sizing:border-box;width:100%;max-width:none;min-width:0;margin:20px 0;padding:18px clamp(14px,4%,26px);border:1px solid #ddb57038;border-radius:10px;background:linear-gradient(135deg,#dfb66310,transparent 75%);overflow-wrap:anywhere;--ph-ink:#e1b767}
.ph-home .reader17 .by17{padding:0 24px 12px 0;border-bottom:1px solid #ddb57038}
.ph-home .reader17 .ph-prose{line-height:1.75;text-align:left;margin:14px 0 0}
.ph-home .reader17>p{color:var(--text-muted);font-size:13px}
.ph-home .p7-fields .p7-field{justify-items:center!important;text-align:center!important}
.ph-home .p7-fields .p7-field>small,.ph-home .p7-fields .p7-field>.p7-value{justify-self:center!important;text-align:center!important;margin-inline:0!important}
.ph-home .p7-fields .p7-field>.p7-value{display:flex!important;justify-content:center!important;align-items:center!important;max-width:100%;min-width:0}
.ph-home .p7-field>.p7-value:has(>.ph-icon,>.p7-arc){width:100%;gap:3px!important}

.ph-home .p7-field>.p7-value>:is(.ph-icon,.p7-arc){order:-1;display:flex;align-items:center;justify-content:center;margin:0!important;flex:0 0 13px!important;width:13px!important;height:13px!important}
.ph-home .p7-field>.p7-value>.ph-icon svg{width:13px!important;height:13px!important}
.ph-home .p7-field>.p7-value>span:not(.ph-icon,.p7-arc,.avg624){white-space:normal;overflow-wrap:anywhere}
@container(max-width:390px){
.ph-home .ph-stats157 .p7-field>.p7-value:is(:has(>.ph-icon),:has(>.p7-arc))::after,.ph-home .ph-stats157 .p7-field>.p7-value>:is(.ph-icon,.p7-arc){display:none!important}
}
@container(max-width:280px){
.ph-home .metrics624 .p7-field>.p7-value:is(:has(>.ph-icon),:has(>.p7-arc))::after{display:none!important}
}
.ph-home .reader17 .p8-review>:last-child{margin-bottom:0}
.ph-home .p7-fields .p7-field>.p7-value>:is(.ph-icon,.p7-arc){margin-inline:0!important}
.ph-home .p7-fields .p7-field>.p7-value>.avg624{display:inline-flex;align-items:center}
.ph-home .day611{display:flex;align-items:center;gap:9px;color:var(--text-muted);font-size:11px;margin:23px 0 10px}
.ph-home .day611 strong{font-size:12px;letter-spacing:.05em;color:#86cbb8;text-transform:capitalize}
.ph-home .day611:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#80c4b94a,transparent)}
.ph-home .journal611 .ph-note-card{--wash:color-mix(in srgb,var(--decorNote351,var(--ph-ink)) 9%,transparent);background:linear-gradient(115deg,var(--wash),transparent 80%);border:1px solid color-mix(in srgb,var(--decorNote351,var(--ph-ink)) 24%,transparent);border-radius:9px;padding:12px 15px 13px;margin:10px 0;transition:border-color .2s}
.ph-home .journal611 .ph-note-card:hover{border-color:color-mix(in srgb,var(--ph-ink) 65%,transparent)}
.ph-home .journal611:has(>.ph-note-card:last-child .art611){padding-bottom:1px}
 .ph-home .journal611 .ph-note-card:has(.art611){--book613:84px;box-sizing:border-box;height:112px;min-height:0;display:flex;flex-direction:column;padding-inline-start:114px;margin-block:26px;overflow:visible}
.ph-home .journal611 .ph-note-card:has(.art611)>.ph-eventhead{flex:none;max-height:44px;overflow:hidden;row-gap:0}
.ph-home .journal611 .ph-note-card:has(.art611)>.ph-eventhead :is(.ph-note-link,strong,.p11-meta){white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;max-width:100%;flex-wrap:nowrap!important}
.ph-home .journal611 .ph-note-card:has(.art611)>.ph-comment{flex:1;min-height:0;overflow:hidden}
.ph-home .journal611 .ph-note-card:has(.art611):has(>.ph-comment.full655){height:auto;min-height:112px}
.ph-home .journal611 .ph-note-card:has(.art611)>.ph-comment.full655{flex:none;overflow:visible}
.ph-home .journal611 .ph-note-card:has(.art611)>.corner161>.partner-mark240{top:67px}
.ph-home .journal611 .art611{position:absolute;top:-8px;left:14px;width:var(--book613);aspect-ratio:2/3;cursor:pointer;z-index:1}
.ph-home .journal611 .art611 img{display:block;width:100%!important;height:100%!important;object-fit:cover;border-radius:5px;box-shadow:0 6px 13px #0009;margin:0!important}
.ph-home .journal611 .ph-note-card:hover .art611{filter:none!important}
@media(prefers-reduced-motion:no-preference) and (any-pointer:fine){
.ph-home .journal611 .art611{transition:transform 300ms cubic-bezier(.22,.68,.26,1),rotate 280ms ease;rotate:0deg}
.ph-home .journal611 .ph-note-card:hover .art611{transform:scale(1.075);animation:wave164 680ms ease-in-out -340ms infinite alternate}
}
.ph-home .journal611 .ph-eventhead :is(.ph-note-link,strong){font-size:14px!important;font-weight:600;color:var(--ph-ink)!important;white-space:normal}
.ph-home .journal611 .ph-comment{margin-top:4px}
.ph-home .journal611 .ph-comment,.ph-home .journal611 .ph-comment :is(div,p,blockquote,li){font-family:var(--font-interface,system-ui)!important;font-size:13px!important;line-height:1.45!important}
.ph-home .journal611 .ph-comment span.read654{display:block;width:max-content;max-width:100%;white-space:nowrap;cursor:pointer;color:var(--ph-ink)!important;font:500 .88em/1.2 var(--font-interface,system-ui);background:none!important;border:0!important;box-shadow:none!important;padding:4px 0 0;margin:auto 6px 0 auto;text-decoration:none}
.ph-home .journal611 .ph-comment span.read654:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}

.ph-home .journal611 [data-kind=quote] .ph-comment{--quote-tone:color-mix(in srgb,var(--ph-ink) 40%,var(--text-normal));margin-top:4px}
.ph-home .journal611 [data-kind=quote] .ph-comment :is(div,p,blockquote){font-style:italic;color:var(--quote-tone)}
.ph-home .journal611 [data-kind=quote] .ph-comment blockquote{border:0;padding:0;margin:0;background:none}

.ph-home .p9-group{--ph-ink:var(--accent12)}
.ph-home .echo-orb{--ph-ink:var(--glow)}
.ph-home .echo-duo button.echo-orb .echo-verse{font-size:15px!important;line-height:1.4!important;-webkit-line-clamp:4!important;line-clamp:4;max-height:5.6em}
.ph-home .ph-group157{--ph-ink:var(--group157)}
.ph-home .ph-nav,.ph-home .p134-name,.ph-home .p11-actions button:first-child, :is(.ph-home,.ph-form,.ph-bar,.ph-form-modal) .ph-selected.pd-control,.ph-home [aria-label="Editar Autor"]{--ph-ink:#71bba8}
.ph-home :is(.echo-star,[aria-label="Favoritos"],.oracle121,.p11-sky),.ph-form .ph-stars{--ph-ink:#e1b767}
:is(.ph-form-modal,.ph-form,.ph-home,.ph-bar) .p9-trash{--ph-ink:#ea8985}
:is(.ph-home,.ph-form,.ph-tiles,.ph-bar,.ph-form-modal) :is(button,a,summary,[role=button],input,textarea,select):not(:disabled,.poster158,.p7-heat,.shop634,.resume650 button,.read654,.corner161>.echo-star,.p11-actions button,.oracle121,.rotate121,.ph-stars button,.ph-checkbox343,.weightBoundary354):where(:not(.recommendScore370)):is(:hover,:focus-visible,:active){
 --ph-hover:var(--ph-ink,var(--note-tone,var(--tone,#b58af9)));
 border-color:color-mix(in srgb,var(--ph-hover) 84%,transparent)!important;
 background-color:color-mix(in srgb,var(--ph-hover) 10%,transparent)!important
}
.ph-home.ph-home :is(.ph-action,.p11-name,button.p7-title,.ph-note-link,.p134-name,.p11-meta button,.ph-group157,.p9-link):not(.oracle121,.rotate121,.p11-actions button,.resume650 button,.corner161>.echo-star):is(:hover,:focus-visible){
 color:color-mix(in srgb,var(--ph-hover,#b58af9) 75%,white)!important
}
.ph-home .updates650>button.p9-event{border-radius:9px!important;gap:10px;grid-template-columns:18px minmax(0,1fr)}
.ph-home .updates650>button.p9-event>.copy650>div{margin-top:0}
/* Cronologia: o período acompanha a busca, sem competir com os filtros. */
.ph-home.ph-home .ph-bar.timelineSearch361{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,max-content)!important;align-items:center;gap:5px!important;width:100%!important;max-width:none!important;min-width:0;margin-block:0 var(--ph-bar-gap,5px)!important;--timelineTool361:var(--ph-bar-height,26px)}
.ph-home.ph-home .ph-bar.timelineSearch361>button.p11-period,.ph-home.ph-home .ph-bar.timelineSearch361>input.p9-search{height:var(--timelineTool361)!important;min-height:var(--timelineTool361)!important;max-height:none!important;min-width:0!important;max-width:none!important;margin:0!important;box-sizing:border-box}
.ph-home.ph-home .ph-bar.timelineSearch361>button.p11-period{display:inline-flex!important;align-items:center;justify-content:center;gap:5px;white-space:nowrap;padding-inline:9px!important;width:auto!important;min-width:100px!important}
.ph-home.ph-home .ph-bar.timelineSearch361>input.p9-search{width:100%!important;grid-column:1!important;grid-row:1!important}
.ph-home.ph-home .ph-bar.timelineSearch361>button.p11-period{grid-column:2!important;grid-row:1!important}
.ph-home .p11-period>.ph-icon{flex:none;align-items:center;order:0}
.ph-home .p11-period>.periodLabel361{min-width:0;white-space:nowrap}
.ph-home .p11-period>.periodCompact361{display:none}
@container(max-width:430px){
 .ph-home .p11-period.periodRange361>.periodLabel361{display:none}
 .ph-home .p11-period.periodRange361>.periodCompact361{display:inline}
}
@container(max-width:430px){
 .ph-home .p9-day .updates650 .copy650 small{max-width:48%}
}
.ph-home.ph-home :is(.wish160,.half206):is(:hover,:focus-visible,:active,.press206,:has(:focus-visible)){filter:none!important}
.ph-home.ph-home :is(.wish160,.half206){transition:filter .22s ease}
/* A parent filter composites all descendants, including the rating hearts.
   Keep author cards neutral without applying a filter to their ratings. */
.ph-home.ph-home .wish160:not(.deceasedAuthor350,.shadeParts351):not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)){filter:grayscale(1)!important}
.ph-home.ph-home .deceasedAuthor350:not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)){--hue:#aaa!important;background-color:#111!important}
.ph-home.ph-home .deceasedAuthor350 .copy158{transition:filter .22s ease}
.ph-home.ph-home .deceasedAuthor350 .lift1512>.ph-art{transition:box-shadow 300ms ease,filter .22s ease!important}
.ph-home.ph-home .deceasedAuthor350:not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)) :is(.lift1512>.ph-art,.copy158){filter:grayscale(1)!important}
.ph-home.ph-home .half206:not(.shadeParts351):not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)){filter:grayscale(var(--ph-gray212,.5))!important}
/* Preserve semantic colors (ratings, progress, badges and actions) on muted cards.
   Filter artwork/metadata, and independently desaturate the decorative tint. */
.ph-home .shadeParts351{--shadeFactor351:0;--shadeDecor351:100%}
.ph-home.ph-home .shadeParts351.wish160:not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)){--shadeFactor351:1;--shadeDecor351:0%}
.ph-home.ph-home .shadeParts351.half206:not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)){--shadeFactor351:var(--ph-gray212,.5);--shadeDecor351:calc(100% - var(--ph-gray212,.5) * 100%)}
.ph-home.ph-home .shadeParts351:is(.wish160,.half206):not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)) :is(.lift1512>.ph-art,.copy158,.p11-grouphead,.p12-emblem,.open650>.artFrame270,.homeAuthor291,.art611){filter:grayscale(var(--shadeFactor351))!important}
.ph-home.ph-home .shadeParts351.ph-tile:is(.wish160,.half206):not(:hover:not(.touchShade206),:focus-visible,:active,.press206,:has(:focus-visible)) :is(.ph-icon:not(.partner-mark240 .ph-icon),small){filter:grayscale(var(--shadeFactor351))!important}
.ph-home .shadeParts351.poster158{--decorHue351:color-mix(in srgb,var(--hue) var(--shadeDecor351),#aaa)}
.ph-home .shadeParts351.p9-group{--accent12:color-mix(in srgb,var(--accentSource351) var(--shadeDecor351),#aaa)!important}
.ph-home .shadeParts351:is(.resume650>div,.updates650>button){--decorInk351:color-mix(in srgb,var(--ink650) var(--shadeDecor351),#aaa)}
.ph-home .shadeParts351.p14-comment{--decorNote351:color-mix(in srgb,var(--ph-ink) var(--shadeDecor351),#aaa)}
.ph-home.ph-home .shadeParts351 .lift1512>.ph-art{transition:box-shadow 300ms ease,filter .22s ease!important}
.ph-home.ph-home .shadeParts351 :is(.copy158,.p11-grouphead,.homeAuthor291,.art611){transition:filter .22s ease}

.ph-home .ph-nav button.pd-control:not([aria-label]){font-size:clamp(10px,1.78cqi,12px)!important}
.ph-home .ph-inner button.ph-action[aria-labelledby]{flex:0 0 24px!important;padding:0!important}
.ph-home .ph-nav>.ph-cog[aria-labelledby]{flex:0 0 30px}
.ph-form .ph-foot button:is(.p11-reset,[aria-pressed])[aria-labelledby]{width:24px!important;height:24px!important;min-height:24px!important;max-height:24px!important;min-width:24px!important;max-width:24px!important;flex:0 0 24px!important;padding:0!important;display:grid;place-items:center;aspect-ratio:1;margin:0}
.ph-form .ph-foot button.p11-reset[aria-labelledby]{border:1px solid #494747!important;color:#b9b6b2!important}
.ph-form .ph-foot button.p11-reset[aria-labelledby]:enabled:is(:hover,:focus-visible){color:#b89adf!important;border-color:currentColor!important}
.ph-form :is(.ph-foot,.episodeEdit320) button.p9-trash[aria-labelledby]{border:1px solid #c97775!important;color:#ea8985!important;padding:0!important;width:24px!important;height:24px!important;min-width:24px!important;max-width:24px!important;min-height:24px!important;max-height:24px!important;flex:none!important;display:grid!important;place-items:center;box-shadow:none!important}
.ph-form .ph-foot button.p9-trash[aria-labelledby]{order:-1;margin-right:auto!important}
.ph-home .corner161{position:relative;display:flex;min-width:0;isolation:isolate}
.ph-home.ph-home button.shop634{display:inline-flex;width:auto;min-width:0!important;box-sizing:border-box;align-items:center;justify-content:center;gap:5px;color:var(--ph-ink)!important;font-size:12px;text-decoration:none!important;background:none!important;border:0!important;box-shadow:none!important;padding:4px 7px;min-height:26px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ph-home.ph-home button.shop634 svg{width:16px!important;height:16px!important;stroke:currentColor!important;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
.ph-home button.shop634 svg path:first-child{fill:#161616!important}
.ph-home button.shop634 svg path:last-child{fill:none!important}
.ph-home.ph-home .corner161>button.shop634{position:absolute;left:auto!important;right:17px!important;z-index:5;display:grid!important;place-items:center;padding:0!important;margin:0!important;width:18px!important;min-width:0!important;height:30px!important;filter:drop-shadow(0 1px 2px #000);transition:transform .18s,opacity .18s,filter .18s}
.ph-home.ph-home .corner161:has(>button.shop634) .poster158 .foot158:not(:has(>.line158>.p7-state:only-child)){padding-bottom:8px}
.ph-home .corner161:has(>button:is(.poster158,.p9-group))>button:is(.shop634,.echo-star) svg{transition:transform .18s}
.ph-home .corner161:has(>button:is(.poster158,.p9-group))>button:is(.shop634,.echo-star):is(:hover,:focus-visible,:active) svg{transform:scale(1.18)}

.ph-home.ph-home .corner161>button.shop634:not(:hover,:focus-visible,:active){opacity:.8!important}
.ph-home.ph-home .corner161>button.shop634:is(:hover,:focus-visible,:active){transform:scale(1.18);opacity:1!important;filter:saturate(1.45) brightness(1.09) drop-shadow(0 1px 2px #000)!important}
.ph-home.ph-home .corner161>button.shop634:is(:hover,:focus-visible,:active) svg{opacity:1!important;stroke:var(--ph-ink)!important;stroke-width:2.1}
.ph-home.ph-home button.shop634:is(:hover,:focus-visible,:active){background:none!important;box-shadow:none!important;border:none!important}
.ph-home .corner161:hover,.ph-home .corner161:focus-within{z-index:3}
.ph-home .journal611 .ph-note-card{overflow:visible;margin-left:0;cursor:pointer}
.ph-home .journal611 .ph-note-card:focus-visible{outline:1px solid var(--ph-ink);outline-offset:3px}
.ph-home .journal611 .ph-note-card>.corner161{position:absolute;inset:0;width:auto;height:auto;z-index:4;pointer-events:none}
.ph-home.ph-home .journal611 .ph-note-card>.corner161>button.echo-star{pointer-events:auto!important}

.ph-home .corner161>button:is(.poster158,.p9-group){width:100%!important;flex:1 1 auto;min-width:0}
.ph-home.ph-home .corner161>button.echo-star{position:absolute!important;right:-7px!important;bottom:-10px!important;z-index:5;display:grid!important;place-items:center;padding:0!important;margin:0!important;width:30px!important;height:30px!important;min-height:0!important;background:transparent!important;color:#c3af7c!important;filter:drop-shadow(0 1px 2px #000);transition:transform .18s}
.ph-home.ph-home .corner161>button.echo-star svg{width:16px!important;height:16px!important;stroke:currentColor!important;fill:#161616!important}
.ph-home.ph-home .corner161>button.echo-star[aria-pressed=true] svg{fill:#ffd251!important;stroke:#ffd251!important}
.ph-home.ph-home .corner161>button.echo-star[aria-pressed=false]:not(:hover,:focus-visible){opacity:.8!important}
.ph-home.ph-home .corner161>button.echo-star[aria-pressed=true]{color:#ffd251!important}
.ph-home .corner161>button.echo-star:is(:hover,:focus-visible){transform:scale(1.18)}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .lift1512.stack162{isolation:isolate;aspect-ratio:2/3}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .lift1512.stack162>.ph-art{position:absolute;inset:3% 3% auto;width:94%!important;transform-origin:50% 50%;box-shadow:0 2px 5px #0009,0 5px 10px #0006}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162>.ph-art:first-child{z-index:4}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162>.ph-art:nth-child(2){z-index:3;transform:translate(-2.65%,.35%) rotate(-5deg)}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162>.ph-art:nth-child(3){z-index:2;transform:translate(2.65%,0) rotate(5deg)}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162>.ph-art:nth-child(4){z-index:1;transform:translate(-.3%,0) rotate(-5.5deg)}

.ph-home .p9-groups:has(.pile164){row-gap:48px;padding-block:22px 25px}
.ph-home .p9-groups button.p9-group:has(.pile164){grid-template-columns:94px minmax(0,1fr);gap:8px 15px;padding:6px 13px;grid-template-rows:auto auto;min-height:108px!important;overflow:visible!important;align-content:center}
.ph-home .p9-groups button.p9-group .pile164>.ph-art:first-child{box-shadow:0 3px 6px #0008,0 10px 13px -4px #000c}

.ph-home .p9-groups .pile164{grid-row:1/3;position:relative;width:100%;aspect-ratio:2/3;margin-block:-30px;align-self:center;z-index:1}
.ph-home .p9-groups .pile164>.ph-art{width:94%;margin:0 auto;border-radius:3px;box-shadow:0 3px 6px #0009;outline:none}
.ph-home .p9-groups .pile164:not(.stack162){display:flex;align-items:center}
.ph-home .p9-groups button.p9-group:has(.pile164) .p11-grouphead{align-self:center}
.ph-home .p9-group .p11-grouphead.withCreator673{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 6px;text-align:left}
.ph-home .p9-group .credits676{grid-column:1/-1;display:flex;gap:6px;align-items:baseline;min-width:0}
.ph-home .p9-group .credits676 .publisher676{order:1;margin-inline-start:auto;text-align:right;color:var(--dim);font-size:10px;font-weight:400;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.ph-home .p9-group .credits676{container-type:inline-size}
.ph-home .p9-group .credits676 .creator673:not(:only-child){flex:1 1 0%;min-width:0;max-width:none}
.ph-home .p9-group .credits676 .publisher676{flex:0 0 auto;max-width:100%}
.ph-home .p9-group .credits676 .publisher676:not(:only-child){max-width:min(calc(100% - 6px),max(60%,8ch))}
@container(max-width:150px){
 .ph-home .p9-group .credits676 .creator673{font-size:10.25px}
}
.ph-home .p9-group .creator673{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px;font-weight:400;line-height:1.3}
.ph-home .p9-groups button.p9-group:has(.pile164) .p11-pair{align-self:center}
.ph-home .p9-groups button.p9-group:has(.pile164) strong{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.24}
@media(prefers-reduced-motion:no-preference){
@keyframes wave164{from{rotate:-1.35deg}to{rotate:1.35deg}}
.ph-home .p9-groups .pile164{transition:transform .28s ease,rotate .28s ease}
.ph-home .p9-groups button.p9-group:is(:hover,:focus-visible) .pile164{transform:translateY(-2%) scale(1.075);animation:wave164 680ms ease-in-out -340ms infinite alternate}
}
.ph-home .corner161 .foot158 .line158:not(:has(>.p7-state:only-child)){padding-right:6px}
 .ph-home .p7-caption:has(>span.p7-title){display:flex!important;align-items:center;justify-content:center;gap:8px;min-width:0}
 .ph-home .p7-caption:has(>span.p7-title)::before,.ph-home .p7-caption:has(>span.p7-title)::after{content:none!important}
 .ph-home .p7-caption>span.p7-title{display:flex!important;align-items:center;justify-content:center;flex:1 1 0!important;gap:9px;color:var(--tone);font-size:22px;font-weight:600;line-height:1.25;letter-spacing:-.04em;cursor:default;min-width:0;overflow-wrap:anywhere;text-align:center;white-space:normal}
 .ph-home .p7-caption>span.p7-title::before,.ph-home .p7-caption>span.p7-title::after{content:""!important;display:block!important;position:static!important;flex:1 0 10px;height:1px!important;min-width:10px;background:var(--tone)!important;opacity:.52;pointer-events:none}
 .ph-home .p7-caption>span.p7-title>span{min-width:0;overflow-wrap:anywhere}
 .ph-home .panel625{min-width:0;text-align:center}
 .modal .ph-tiles.add201.addGroup240{grid-template-columns:1fr!important}
 .modal .ph-tiles.add201.addGroup240 button.ph-tile{min-height:46px}
 .ph-home .ph-hero .p7-summary,.ph-home .ph-hero .p7-summary p,.ph-home .bio160>div>p,.ph-home .synopsis625>div{text-align:center!important}

 .ph-home .p7-fields .p7-field:not(button){cursor:default}
 .ph-home .p7-banner:has(.shelf625){container-type:inline-size;display:block;width:100%;padding:0;border:0}
 .ph-home .shelf625{margin:2px 0 8px;text-align:center}
 .ph-home .shelf625.has625{display:grid;grid-template-columns:23% minmax(0,1fr);align-items:center;gap:18px}
 .ph-home .shelf625>.ph-art{aspect-ratio:2/3;width:100%;border-radius:5px;box-shadow:0 5px 12px #0007;overflow:hidden}
 .ph-home .shelf625>.ph-art img{width:100%;height:100%;display:block;object-fit:cover}
 @keyframes sway629{from{rotate:1.35deg}to{rotate:-1.35deg}}
 @media (prefers-reduced-motion:no-preference) and (any-pointer:fine){
 .ph-home :is(.ph-hero>.p11-jacket,.bio160>div:first-child,.shelf625)>.ph-art{
 position:relative;transform-origin:50% 54%;rotate:0deg;transition:transform 300ms cubic-bezier(.22,.68,.26,1),rotate 280ms ease!important}
 .ph-home :is(.ph-hero>.p11-jacket,.bio160>div:first-child,.shelf625)>.ph-art:hover{
 z-index:2;transform:translateY(-3%) scale(1.075);animation:sway629 680ms ease-in-out -340ms infinite alternate}
 }
 .ph-home .shelf625 .p7-by{font-size:12px;color:var(--text-muted);margin:3px 0 9px}
 .ph-home .synopsis625:not([hidden]){margin:8px 0 0;font-size:13px;color:var(--text-normal);line-height:1.5;text-align:center;overflow-wrap:anywhere;white-space:pre-line}
 .ph-home .p7-caption>button.edit630 .ph-icon,.ph-home .p7-caption>button.edit630 svg{width:19px!important;height:19px!important;color:inherit!important;stroke-width:1.6}
 .ph-home .p7-caption>button.edit630:is(:hover,:focus-visible){filter:brightness(1.2)}
 .ph-home :is(.ph-hero .p7-summary,.ph-hero .p7-summary p,.bio160>div>p,.synopsis625:not([hidden]),.synopsis625>div){color:#b9b8b1!important;color:color-mix(in srgb,var(--text-normal) 68%,var(--text-muted))!important}
 .ph-home .p7-summary:empty{display:none}
 @container(max-width:420px){.ph-home .shelf625.has625{grid-template-columns:1fr;gap:10px}.ph-home .shelf625>.ph-art{width:100px;justify-self:center}}
.ph-home .bio160{display:grid;grid-template-columns:28% minmax(0,1fr);gap:18px;align-items:center;margin:9px 0 20px;text-align:center}
.ph-home .bio160 .ph-art,.ph-home .face160{aspect-ratio:2/3;width:100%;border-radius:5px;box-shadow:0 5px 12px #0007;overflow:hidden}
.ph-home .face160{display:grid;place-items:center;background:radial-gradient(ellipse at center,#23443e,#102323 70%);color:#96d6bd;font:26px Georgia;outline:1px solid #95caba55;outline-offset:-7px}
.ph-home .p7-caption:has(+.by626){margin-bottom:0!important;padding-bottom:0!important;min-height:0!important}
.ph-home .p7-caption+.by626{display:flex!important;flex-wrap:wrap;gap:0;justify-content:center;align-items:center;min-width:0;min-height:0!important;margin:-3px 0 0!important;padding:0!important;line-height:1}
.ph-home .by626.by626 button.pd-control.author626.divider261::before{
 content:"";position:absolute;inset-inline-start:0;top:50%;width:1px;height:.88em;transform:translateY(-50%);background:currentColor;opacity:.44;pointer-events:none}
.ph-home .by626.by626 button.pd-control.author626{
 position:relative!important;flex:0 0 auto!important;min-width:0!important;max-width:100%!important;
 --ph-ink:#71bba8;display:inline-flex!important;justify-content:center;align-items:center;
 color:#71bba8!important;-webkit-text-fill-color:currentColor!important;background:transparent!important;border:0!important;box-shadow:none!important;
 font:500 14px/18px var(--font-interface,system-ui)!important;letter-spacing:normal!important;text-transform:none!important;
 margin:0!important;padding:2px 9px!important;height:auto!important;min-height:22px!important;max-height:none!important;
 width:auto!important;max-width:100%;box-sizing:border-box;white-space:normal!important;overflow-wrap:anywhere;text-align:center;cursor:pointer}
.ph-home .by626.by626 button.pd-control.author626:is(:hover,:focus-visible,:active){color:#96d6c6!important;text-decoration:underline;text-underline-offset:3px}
.ph-home .p7-caption+.by626.compactBy295{width:100%;max-width:100%;flex-wrap:nowrap!important;overflow:hidden}
.ph-home .by626.compactBy295 button.pd-control.author626{display:block!important;white-space:nowrap!important;overflow:hidden;text-overflow:clip}
.ph-home .by626.compactBy295 button.pd-control.author626.limited295{max-width:calc(100% - 24px)!important}
.ph-home .by626.compactBy295 button.pd-control.moreAuthors295{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto!important;width:auto!important;min-width:24px!important;max-width:none!important;height:22px!important;min-height:22px!important;max-height:22px!important;margin:0!important;padding:0!important;background:transparent!important;border:0!important;border-radius:4px!important;box-shadow:none!important;color:#71bba8!important}
.ph-home .by626.compactBy295 button.pd-control.moreAuthors295:is(:hover,:focus-visible,:active){color:#96d6c6!important;background:#71bba810!important}
.ph-home .by626.compactBy295 button.moreAuthors295 .ph-icon{display:flex;align-items:center;justify-content:center}
.ph-home .by626.compactBy295 button.moreAuthors295 svg{width:16px;height:16px;transform:translateX(-6px)}
.ph-home .by626.compactBy295 button.pd-control:is(.author626,.moreAuthors295)[hidden]{display:none!important}
.ph-home .p7-fields.metrics624{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;align-items:stretch;gap:2px;padding-block:5px;border-block:1px solid var(--background-modifier-border);container-type:inline-size}
.ph-home .p7-fields.metrics624>.p7-field{display:grid!important;align-content:start;justify-items:center;grid-template-columns:minmax(0,1fr);grid-template-rows:15px auto;gap:3px;min-width:0;width:100%!important;height:auto!important;max-height:none!important;padding:3px 1px!important;margin:0!important;font-size:12px;line-height:15px;box-sizing:border-box}
.ph-home .metrics624 .p7-field small{font-size:11px;color:var(--text-muted);font-weight:400}
.ph-home .metrics624 .p7-value{display:flex;align-items:center;justify-content:center;gap:4px;min-height:17px;line-height:17px;font-size:12px;font-variant-numeric:tabular-nums}
.ph-home .metrics624 .ph-stars{margin:0!important;justify-content:center;flex-wrap:nowrap;gap:1px!important;font-size:12px}
.ph-home .metrics624 .ph-stars span{font-size:12px!important}
.ph-home .metrics624 .ph-icon svg,.ph-home .metrics624 .p7-arc{width:13px;height:13px}
@container(max-width:280px){.ph-home .metrics624 .ph-stars span{font-size:10px!important}.ph-home .metrics624 .ph-icon,.ph-home .metrics624 .p7-arc{display:none!important}}
.ph-home .bio160 p{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}
.ph-home.ph-home .ph-bar select[data-ph-field][data-default633="true"]{color:var(--dim,var(--text-muted,#938f8e))!important;-webkit-text-fill-color:currentColor!important}
.ph-home.ph-home .ph-bar select[data-ph-field][data-default633="false"]{color:var(--text-normal,#ddd)!important;-webkit-text-fill-color:currentColor!important}
.ph-home.ph-home.ph-home .ph-bar.authorTools330.filterWide313{
 display:grid!important;grid-template-columns:minmax(0,1fr) clamp(132px,25%,160px) repeat(3,var(--ph-bar-height,26px));gap:var(--ph-bar-gap,5px)!important;align-items:center;margin-block:var(--ph-bar-gap,5px)!important
}
.ph-home.ph-home .authorTools330>:is(input,select){width:100%!important;min-width:0!important;max-width:none!important}
@container(max-width:460px){
 .ph-home.ph-home.ph-home .ph-bar.authorTools330.filterWide313{grid-template-columns:minmax(0,1fr) repeat(3,var(--ph-bar-height,26px))}
 .ph-home .authorTools330>input{grid-column:1/-1}
}
 .ph-home .prefs211{--basis211:calc((100% - 20px)/3 - .1px)}
 .ph-home .prefs211[data-count="4"]{--basis211:calc((100% - 30px)/4 - .1px)}
 .ph-home .prefs211 select{min-width:0!important;max-width:100%;text-overflow:ellipsis}
 @container(max-width:593px){
  .ph-home .prefs211[data-count="4"]{--basis211:calc((100% - 10px)/2 - .1px)}
 }
 @container(max-width:450px){
  .ph-home .prefs211{--basis211:calc((100% - 10px)/2 - .1px)}
  .ph-home .prefs211:is([data-count="3"],[data-count="5"]):not(.scoped211)>label:first-child,
  .ph-home .prefs211.scoped211:is([data-count="3"],[data-count="5"]) .mediaPrefs346+label{flex-basis:100%!important}
 }
 @container(max-width:285px){
  .ph-home .prefs211 label{flex-basis:100%!important}
 }
 .ph-home .mediaPrefs346{flex:1 0 100%;min-width:0;display:grid;gap:3px}
 .ph-home .mediaPrefLabel346{font-size:12px;line-height:15px;color:var(--text-muted)}
 .ph-home.ph-home.ph-home.ph-home>.mediaFrame347>.mediaToggles346{--mediaHeight347:var(--ph-bar-height,26px);margin-block:0!important}
 ${mediaCSS347}
.ph-home.ph-home.ph-home .ph-bar:is(.filterWide313,.shelfFields21,.shelfTabs21){width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}
.ph-home.ph-home.ph-home .ph-bar:is(.filterWide313,.shelfFields21)>:is(input,select,button.ph-action),
.ph-home.ph-home .shelfTools21>.shelfSearch207>:is(input,button.ph-action){
 box-sizing:border-box!important;height:var(--ph-bar-height,26px)!important;min-height:var(--ph-bar-height,26px)!important;max-height:var(--ph-bar-height,26px)!important;margin:0!important
}
.ph-home.ph-home.ph-home .ph-bar.filterWide313:not(.shelfTools21,.recommendControls370,.authorTools330){
 display:flex!important;justify-content:stretch!important;align-items:stretch;flex-wrap:wrap!important;gap:5px!important;margin-block:0 var(--ph-bar-gap,5px)!important
}
.ph-home.ph-home.ph-home .stats31 .statControls313 .filterWide313{margin-block:0!important}
.ph-home.ph-home.ph-home .ph-bar.filterWide313:not(.shelfTools21,.recommendControls370,.authorTools330)>select{
 flex:1 1 105px!important;max-width:none!important;min-width:0!important;width:auto!important;margin:0!important
}
.ph-home.ph-home.ph-home .ph-bar.filterWide313:not(.shelfTools21,.recommendControls370,.authorTools330)>button:not(.ph-action){
 flex:1 1 auto!important;min-width:0!important;max-width:none!important;width:auto!important;margin:0!important;white-space:normal!important;overflow-wrap:anywhere
}
.ph-home.ph-home.ph-home .ph-bar.filterWide313:not(.shelfTools21,.recommendControls370,.authorTools330)>input{
 flex:1 0 100%!important;width:100%!important;max-width:none!important;min-width:0!important;box-sizing:border-box
}
.ph-home.ph-home.ph-home .ph-bar.filterWide313:not(.shelfTools21,.recommendControls370)>button.ph-action{
 flex:0 0 var(--ph-bar-height,26px)!important;min-width:var(--ph-bar-height,26px)!important;max-width:var(--ph-bar-height,26px)!important;width:var(--ph-bar-height,26px)!important;margin:0!important;align-self:center
}
@container(max-width:430px){
 .ph-home.ph-home.ph-home .ph-bar.filterWide313:not(.shelfTools21,.recommendControls370,.authorTools330)>select{flex-basis:90px!important}

}
@container(max-width:450px){
 /* Mantenha as três ações do Diário e da Cronologia juntas. */
 .ph-home.ph-home.ph-home .ph-bar.filterWide313:has(>select.order126){
  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr)) repeat(3,var(--ph-bar-height,26px))
 }
 .ph-home .filterWide313:has(>select.order126)>:is(input,select:first-of-type){grid-column:1/-1!important}
}

.ph-home.ph-home .ph-bar.shelfTools21,.ph-home.ph-home .ph-bar.shelfFields21{
 display:grid!important;gap:5px!important;min-width:0;align-items:center;margin-block:5px!important;--tool21:var(--ph-bar-height,26px)}
.ph-home.ph-home .ph-bar.shelfTools21{margin-block-end:0!important;grid-template-columns:var(--tool21) minmax(0,1fr) repeat(3,var(--tool21))!important}
.ph-home.ph-home .ph-bar.shelfTools21:not(:has(>button:nth-of-type(4))){grid-template-columns:var(--tool21) minmax(0,1fr) repeat(2,var(--tool21))!important}
.ph-home .shelfTools21 .shelfSearch207{display:grid;grid-template-columns:var(--tool21) minmax(0,1fr);align-items:center;gap:5px;min-width:0}
.ph-home.ph-home .shelfTools21 button.ph-action{width:var(--tool21)!important;min-width:0!important;height:var(--tool21)!important;max-height:none!important;max-width:none!important;margin:0!important;padding:0!important}
.ph-home .shelfTools21 button[aria-pressed=true]:not(.echo-star){--ph-ink:#71bba8;color:#71bba8!important;border-color:#71bba8!important}
.ph-home .shelfTools21 input.p9-search{grid-column:2!important;min-width:0;width:100%!important;height:var(--tool21)!important;box-sizing:border-box}
.ph-home .shelfTools21 input.byAuthor128::placeholder{color:#71bba8!important}
.ph-home.ph-home .ph-bar.shelfFields21{grid-template-columns:minmax(190px,1.6fr) repeat(calc(var(--fields21) - 1),minmax(0,1fr))!important;margin-block-end:18px!important}
.ph-home.ph-home .ph-bar.shelfFields21>select{grid-area:auto!important;min-width:0!important;max-width:none!important;width:100%!important;height:var(--tool21)!important;box-sizing:border-box;text-overflow:ellipsis;padding-inline:8px 20px!important}
@container(max-width:550px){
 .ph-home.ph-home .ph-bar.shelfFields21{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .ph-home.ph-home .ph-bar.shelfFields21>select:first-child,.ph-home.ph-home .ph-bar.shelfFields21>select:last-child:nth-child(even){grid-column:1/-1!important}
}
.ph-bar.p7-tools>button.echo-star:is(:hover,:focus-visible,[aria-pressed=true]){
 color:var(--ph-ink)!important;border-color:color-mix(in srgb,var(--ph-ink) 69%,#191819)!important}
.ph-bar.p7-tools>button.echo-star>.ph-icon{display:inline-flex;align-items:center}
.ph-bar.p7-tools>button.echo-star svg{width:14px!important;height:14px!important;stroke-width:1.7!important;transition:fill .14s ease}
.ph-bar.p7-tools>.partner-mark240{width:24px;height:24px;box-sizing:border-box;justify-content:center;
 border-radius:5px;border:1px solid color-mix(in srgb,#ef80ad 69%,#191819)}
.ph-home .poster158.groupCard209 .copy158{min-width:0;grid-template-columns:minmax(0,1fr)}
.ph-home .poster158.groupCard209 .copy158 .meta209{display:flex;align-items:center;justify-content:center;gap:3px;min-width:0;white-space:nowrap;height:14px;line-height:14px}
.ph-home .groupCard209 .meta209 .names210{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ph-home .groupCard209 .meta209 .language668{flex:none}
.ph-home .poster158 .lift1512.stack162>.ph-stars{z-index:5}
.ph-home .ph-grid button.groupCard209 .foot158{min-width:0;container-type:inline-size}
.ph-home .ph-grid .groupCard209 .foot158 .line158:has(>.pct158){flex-wrap:nowrap;white-space:nowrap;gap:2px;padding-right:3px}
@container(max-width:140px){
 .ph-home .ph-grid .groupCard209 .foot158 .line158:has(>.pct158){font-size:clamp(10px,8.45cqi,11px)}
}
.ph-home .p9-groups button.p9-group .p11-pair.stats209>div{display:grid;grid-template-columns:auto minmax(12px,1fr) auto;gap:5px;align-items:center;color:var(--dim);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
.ph-home .p9-groups .stats209>div>span:first-child{min-width:42px}
.ph-home .p9-groups .stats209{container-type:inline-size;min-width:0}
.ph-home .p9-groups .p11-grouphead small:empty{display:none}
.ph-home .p9-groups .pile164>.ph-stars{position:absolute;top:-5px;left:50%;transform:translate(-50%,-50%);z-index:5;flex-wrap:nowrap;width:max-content;pointer-events:none;filter:drop-shadow(0 1px 1px #0008)}
.ph-home .p9-groups .pile164>.ph-stars span{font-size:11px}
@container(max-width:169px){
 .ph-home .p9-groups button.p9-group .p11-pair.stats209>div{font-size:10px;gap:4px}
}
.ph-home .metrics624 .p7-field.status209 small{white-space:nowrap;font-size:clamp(9px,3.7cqi,11px)}
.ph-home .ph-grid .poster158 .foot158 small{font-size:11px}
.ph-home.ph-home .artFrame270.product572::before,.ph-home.ph-home .artFrame270.product572::after{content:none!important;box-shadow:none!important}
.ph-home .artFrame270.product572{border-radius:0!important}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162.productStack574>.ph-art:first-child{transform:translateY(5%) scale(.84);filter:drop-shadow(0 2px 3px #000c)}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162.productStack574>.ph-art[aria-hidden]{opacity:.72;pointer-events:none}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162.productStack574>.ph-art:nth-child(2){transform:translate(-19%,-12%) rotate(-10deg) scale(.54)}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .stack162.productStack574>.ph-art:nth-child(3){transform:translate(19%,-12%) rotate(10deg) scale(.54)}
.ph-home .resume650 .open650>.artFrame270.product572{margin-block:-4px}

.ph-home .artFrame270.artFrame270{
 --artRatio270:5/7;position:relative;aspect-ratio:var(--artRatio270)!important;
 height:auto!important;min-height:0!important;overflow:hidden!important;box-sizing:border-box;
}
.ph-home .artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"]){--artRatio270:1}
.ph-home .artFrame270.artFrame270[data-art-shape270="circle"]{border-radius:50%!important}
.ph-home .artFrame270[data-art-shape270="circle"]>.face160{border-radius:inherit}
.ph-home .artFrame270>img.artImage270{
 position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
 min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;
 display:block!important;object-fit:cover!important;object-position:center;margin:0!important;aspect-ratio:auto!important;
 border-radius:inherit!important;
}
.ph-home .artFrame270>.face160{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto}
.ph-home :is(.ph-grid button.poster158,.p9-groups button.p9-group) .lift1512.stack162,.ph-home .p9-groups .pile164{aspect-ratio:5/7!important}
/* Square and circular artwork share the vertical card's rectangular art slot, never its crop. */
.ph-home .ph-grid button.poster158 .lift1512:not(.stack162):has(>.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"])){aspect-ratio:5/7;display:flex;align-items:center;justify-content:center}
.ph-home .ph-grid button.poster158 .lift1512:not(.stack162):has(>.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"]))>.ph-stars{top:calc(100% / 7 - 6px)}
.ph-home .ph-grid button.poster158 .lift1512.stack162:is([data-art-shape270="square"],[data-art-shape270="circle"]){aspect-ratio:5/7!important}
.ph-home .ph-grid button.poster158 .lift1512.stack162:is([data-art-shape270="square"],[data-art-shape270="circle"])>.ph-art{inset:50% 3% auto;translate:0 -50%}
.ph-home .ph-grid button.poster158.groupCard209 .lift1512.stack162.shelfDeck1029>.ph-art{inset:0 0 auto;width:100%!important}
.ph-home .ph-grid button.poster158.groupCard209 .lift1512.stack162.shelfDeck1029:is([data-art-shape270="square"],[data-art-shape270="circle"])>.ph-art{top:50%}
.ph-home .ph-grid button.poster158 .lift1512.stack162:is([data-art-shape270="square"],[data-art-shape270="circle"])>.ph-stars{top:calc(16.428571% - 6px)}
.ph-home .p9-groups .pile164:is([data-art-shape270="square"],[data-art-shape270="circle"]){aspect-ratio:1!important}
.ph-home .resume650 .open650>.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"]){align-self:center}
.ph-home .resume650 .open650>:is(.artFrame270,.ph-boxArt1023){width:60px;flex:0 0 60px}
.ph-home .resume650 .open650>.artFrame270,.ph-home .resume650 .ph-boxArt1023>.artFrame270{border-radius:4px;box-shadow:0 4px 10px #0007}
.ph-home .journal611 .art611.artFrame270{position:absolute!important;inset:auto auto auto 14px;top:-3px;width:var(--book613);border-radius:5px;box-shadow:0 6px 13px #0009}
.ph-home .journal611 .ph-note-card:has(.art611:is([data-art-shape270="square"],[data-art-shape270="circle"])){--book613:84px}
.ph-home .journal611 .art611.artFrame270:is([data-art-shape270="square"],[data-art-shape270="circle"]){top:50%;translate:0 -50%}
`})
const hearts160=(host,rating,edit=false)=>{
 const score=stars(host,rating,edit,true),row=host.lastElementChild;row.style.setProperty('--ph-ink','#ff565f')
 for(const [i,e] of Array.from(row.children).slice(0,5).entries()){
 e.textContent=''
 if(edit){
 const click=e.onclick,keydown=e.onkeydown
 const min=()=>{if(score()===0.5)score.set(1)}
 e.onclick=event=>{click(event);min()}
 e.onkeydown=event=>{keydown(event);min()}
 }
 if(edit)e.setAttribute('aria-label','Avaliar com '+(i+1)+' de 5. Metade esquerda para meio coração.')

 e.style.setProperty('-webkit-text-fill-color','transparent','important')
 }
 return score
}
function logo202(img,m={}){
 img.style.objectFit='cover';vivid155(img)
 const css=(k,v)=>img.style.setProperty(k,v,'important')
 if(m?.portraitFocus200)css('object-position',m.portraitFocus200)
 const logo=m?.logo200||m?.photoLabel==='Logotipo'||(m?.organization&&!m?.photoLabel)
 if(!logo&&m?.photoLabel!=='Autorretrato')return
 css('box-sizing','border-box');css('object-fit','contain')
 css('padding',logo?'5%':'7%');css('background-color',m?.logo200==='dark'?'#29272a':'#f2eee7')
 const darkJpeg=m?.logo200==='dark'&&/\.jpe?g$/i.test(m?.portrait||'')
 if(darkJpeg)css('background-color','#000')
 const fit=()=>{
  const ratio=img.naturalWidth/img.naturalHeight,poster=Math.abs(ratio-2/3)<.025||Math.abs(ratio-(unitArt270(m.portraitShape267)?1:5/7))<.015
  if(poster){css('padding','0');css('object-fit','cover');css('background-color','transparent');return}
  if(!logo)return
  try{
   // A amostra serve só para medir margens e contraste. O navegador exibe o original.
   const c=img.ownerDocument.createElement('canvas')
   const w=c.width=Math.max(8,Math.round(144*Math.min(1,ratio))),h=c.height=Math.max(8,Math.round(144/ratio*Math.min(1,ratio)))
   const ctx=c.getContext('2d')
   ctx.drawImage(img,0,0,w,h)
   const data=ctx.getImageData(0,0,w,h).data
   let total=0,mono=0,light=0,gray=0,bx=0,by=0
   const edge=[[],[],[]]
   for(let i=0;i<data.length;i+=4){
    if(data[i+3]<20)continue
    const x=i/4%w,y=Math.floor(i/4/w),r=data[i],g=data[i+1],b=data[i+2]
    const l=.21*r+.72*g+.07*b
    bx=Math.max(bx,Math.abs(x+.5-w/2)+.5);by=Math.max(by,Math.abs(y+.5-h/2)+.5)
    total++
    if(Math.max(r,g,b)<55)mono++
    if(l>140)light++
    if(Math.abs(y/h-.5)<.14&&l>55&&l<100&&Math.max(r,g,b)-Math.min(r,g,b)<15)gray++
    if((!x||!y||x===w-1||y===h-1)&&data[i+3]>235){
     edge[0].push(r);edge[1].push(g);edge[2].push(b)
    }
   }
   if(!total)return
   if(total>.96*w*h&&edge[0].length>.5*(2*w+2*h-4)){
    css('background-color','rgb('+edge.map(row=>row.sort((a,b)=>a-b)[Math.floor(row.length/2)]).join(',')+')')
    if(darkJpeg&&mono>total*.6&&img.parentElement?.classList.contains('ph-art')){
     // Em imagens opacas, use apenas a folga preta que circunda o desenho.
     let half=0
     for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])>25)half=Math.max(half,Math.abs(i/4%w+.5-w/2)+.5)
     const zoom=Math.min(1.45,.44*w/half)
     if(half&&ratio>=1&&zoom>1.05)css('transform','scale('+zoom+')')
    }
    return
   }
   if(total>.86*w*h&&mono>total*.7&&light>total*.06){css('background-color','#050505');return}
   const inverse=mono>total*.995&&img.parentElement?.classList.contains('ph-art')
   const dark=inverse||m?.logo200==='dark'||(!m?.logo200&&light>total*.6)
   const bg=dark?'radial-gradient(ellipse at center,#302c38,#16151c)':'radial-gradient(ellipse at center,#f8f5ec,#d7d0c4)'
   if(inverse){
    css('filter','invert(.93)');css('background-color','transparent')
    img.parentElement?.style.setProperty('background',bg,'important')
   }else css('background-image',bg)
   // A ampliação só ocupa margens transparentes dentro do quadro escolhido.
   const scale=Math.min(.9/ratio,1.4)
   const zoom=Math.min(2.8,.88*w/(2*bx*ratio*scale),1.36*h/(2*by*scale))
   if(zoom>1.08&&img.parentElement?.classList.contains('ph-art'))css('transform','scale('+zoom+')')
  }catch{}
 }
 if(img.complete&&img.naturalWidth)fit()
 else img.addEventListener('load',fit,{once:true})
}
function face160(host,a){
 frameArt270(host,a.m?.portraitShape267)
 const file=portraitFile984(vault160,a.m?.portrait)
 const fallback=()=>{host.empty();host.createDiv({cls:'face160',text:a.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase()})}
 if(!file&&(!a.m?.photo||presets160.get(name177(a.name)==='maruo suehiro'?'suehiro maruo':authorId(a))?.photo!==a.m.photo))return fallback()
 const img=panelImage(host,{cls:'artImage270'});img.loading='lazy';img.alt=a.name;img.onerror=fallback
 if(file)img.src=vault160.getResourcePath(file)
 else photo160(a.m.photo).then(blob=>{
 if(!img.isConnected)return
 const local=URL.createObjectURL(blob)
 img.onload=()=>URL.revokeObjectURL(local)
 img.onerror=()=>{URL.revokeObjectURL(local);fallback()}
 img.src=local
 }).catch(fallback)
 logo202(img,a.m)
}
const editAuthor160=async (a,fromDiag21=false)=>{
 const f=a?.f,v=vault160,d=new Modal(this.app),c=d.contentEl
 const original=f?await v.read(f):''
 const m=fromDiag21&&f?splitDoc(original).m:a?.m||{}
 if(fromDiag21&&(m.type!=='ph-author'||m.title!==a.name||m.phExample161))return new Notice('A ficha mudou. Reabra o diagnóstico.')
 d.modalEl.addClass('ph-form-modal');c.addClass('ph-form');d.titleEl.setText(a?'Editar Autor':'Novo Autor')
 editorLayout658(d)
 const form=c.createDiv({cls:'ph-fields'}),main=form.createDiv({cls:'ph-main154 entity658'}),side=form.createDiv({cls:'ph-side154'})
 const pair=()=>main.createDiv({cls:'ph-line ph-pair'})
 if(a?.books?.length&&!fromDiag21){
  const avg=authorAverage340(a.books,groups)
  if(avg)side.createEl('small',{text:avg.label+' · Calculada automaticamente'})
 }
 const top=pair(),name=formField(top,'Nome',a?.name),country=formField(top,m.organization?'País':'Nacionalidade',m.country)
 const role200=top.createEl('label',{cls:'role200 ph-inlineCheck343'}),org200=check343(role200)
 org200.checked=!!m.organization
 role200.createEl('span',{text:'Estúdio ou Coletivo'})
  const dates=side.createDiv({cls:'ph-line ph-pair'}),born=formField(dates,m.organization?'Fundação':'Nascimento',stamp(m.born)),died=formField(dates,m.organization?'Encerramento':'Falecimento',stamp(m.died))
 born.placeholder=died.placeholder='Ano ou DD/MM/AAAA'
 org200.onchange=()=>{
  if(org200.checked)lookup.style.setProperty('display','none','important')
  else lookup.style.removeProperty('display')
  path.role21(org200.checked)
  country.parentElement.firstElementChild.setText(org200.checked?'País':'Nacionalidade')
  born.parentElement.firstElementChild.setText(org200.checked?'Fundação':'Nascimento')
  died.parentElement.firstElementChild.setText(org200.checked?'Encerramento':'Falecimento')
  const hint=side.querySelector('.birth669 span')
  if(hint)hint.setText(org200.checked?'Data de Fundação Desconhecida':'Data de Nascimento Desconhecida')
  photoUnknownLabel.setText(org200.checked?'Sem Logotipo':'Sem Retrato')
 }
 const unknown669=birthControl669(side,born,m)

 const authorScore340=authorAverage340(a?.books,groups)
 if(authorScore340){
  const rate=main.createDiv({cls:'ph-line ph-rating'}).createDiv()
  rate.createEl('span',{text:'Avaliação Média'})
  hearts160(rate,authorScore340.value)
  rate.lastElementChild.setAttribute('aria-label',authorScore340.label)
 }else main.style.gridTemplateRows='auto minmax(106px,1fr)'
 const extra=main.createDiv({cls:'ph-line ph-wide summary658'}),field=formField(extra,'Resumo',m.summary,null,'textarea')
 field.placeholder='Opcional'
 editor625(field,()=>searchAuthor176())

 let blob=null,originalPhoto=null,url='',revision=0,source=personId202(m)?'https://www.wikidata.org/wiki/'+personId202(m):'',credit='',presetPhoto=!!m.photo
 const settings169={portrait:true,preview150:true,preset:q=>presets160.get(folded(q))}
 const path=coverEditor(d,side,{cover:m.portrait,coverShape267:m.portraitShape267},()=>({...settings169,logo202:org200.checked,name:name.value.trim()}),{
 reset(){revision++;blob=originalPhoto=null;presetPhoto=false;credit='';if(url)URL.revokeObjectURL(url);url=''},
 credit:()=>credit,original:()=>originalPhoto||blob,
 accept(out,raw,ref){path.set('',artShapes270.get(out)||path.shape);credit=ref||'';showPhoto(out,raw)}
 })
 const photoUnknownRow=side.createEl('label',{cls:'birth669 ph-inlineCheck343'})
 const photoUnknown=check343(photoUnknownRow),photoUnknownLabel=photoUnknownRow.createEl('span',{text:org200.checked?'Sem Logotipo':'Sem Retrato'})
 photoUnknown.checked=m.portraitUnknown200===true&&!path.value&&!presetPhoto
 photoUnknown.onchange=()=>{if(photoUnknown.checked)path.set('',path.shape)}
 path.onChange=value=>{if(value)photoUnknown.checked=false}
 function showPhoto(out,raw){
 photoUnknown.checked=false;blob=out;originalPhoto=raw
 if(url)URL.revokeObjectURL(url)
 url=URL.createObjectURL(blob);path.preview(url)
 }
 if(!photoUnknown.checked&&!path.value&&m.photo&&presets160.get(name177(a.name)==='maruo suehiro'?'suehiro maruo':authorId(a))?.photo===m.photo){
 const seq=revision
 photo160(m.photo).then(b=>{if(revision===seq&&presetPhoto)showPhoto(b,null)}).catch(()=>{})
 }
 const foot=c.createDiv({cls:'ph-foot'})
 const searchAuthor176=(smart=false)=>{
 if(org200.checked){new Notice('Para estúdios e coletivos, informe os dados da organização diretamente na ficha.');return}
 const box=new Modal(this.app),h=box.contentEl
 box.titleEl.setText(smart?'Importação Inteligente · Autor':'Completar Dados');h.addClass('meta121')
 const line=h.createDiv(),q=line.createEl('input')
 q.placeholder='Nome do autor';q.value=name.value.trim();q.enterKeyHint='search'
 master(q,'input')
 const find=button(line,'',search);setIcon(find,'search');quiet657(find,'Buscar Dados')
 const msg=h.createEl('small'),out=h.createDiv()
 let seq=0
 box.onClose=()=>seq++
 q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();search()}}
 q.oninput=()=>{seq++;out.empty();msg.setText('Toque na lupa para pesquisar.')}
 async function search(){
 const term=q.value.trim(),id=++seq
 out.empty()
 if(!term){msg.setText('Digite o nome do autor.');q.focus();return}
 msg.setText('Procurando autores…')
 try{
 const people=await authors22(term)
 if(id!==seq)return
 if(!people.length){msg.setText('Nenhum autor encontrado. Tente outra grafia.');return}
 const countries=await countries22(people)
 if(id!==seq)return
 msg.setText('Escolha um autor para revisar os dados.')
 for(const {e,page,display} of people){
 const title=case178(label22(e)||display,'author')||term
 const place=countries[claim22(e,'P27')?.id],birth=stamp(date22(claim22(e,'P569'))),death=stamp(date22(claim22(e,'P570')))
 const years=birth?[birth,death].filter(Boolean).map(x=>x.slice(-4)).join(' – '):death?'Falecimento em '+death:''
 const desc=e.descriptions?.pt?.value||e.descriptions?.en?.value
 const b=button(out,'',()=>(smart?select176:review)({title,place,birth,death,pic:claim22(e,'P18'),id:e.id,e,page}))
 b.createEl('strong',{text:title})
 b.createEl('small',{text:[place,years,desc].filter(Boolean).join(' · ')||'Dados limitados'})
 }
 }catch{if(id===seq)msg.setText('Não foi possível consultar os autores. Tente novamente.')}
 }
 const select176=async item=>{
 const id=++seq
 out.empty();msg.setText('Buscando biografia e retrato…')
 const file=encodeURIComponent('File:'+item.pic)
 const [bio,photo]=await Promise.all([bio22(item.e,item.page,item.title).catch(()=>''),photoUnknown.checked?null:portrait22(item.pic,item.page).catch(()=>null)])
 if(id!==seq)return
 name.value=item.title;country.value=item.place||'';born.value=item.birth||'';born.oninput();died.value=item.death||''
 field.value=bio||'';field.dispatchEvent(new Event('input',{bubbles:true}));source='https://www.wikidata.org/wiki/'+item.id
 box.close();d.open()
 if(photo){showPhoto(photo,null);credit='https://commons.wikimedia.org/wiki/'+file}
 }
 const review=async item=>{
 const dialog=new Modal(this.app),body=dialog.contentEl
 body.addClass('echo-box');utility618(dialog);dialog.titleEl.setText('Cadastro Assistido')
 body.createEl('small',{text:'Confira os dados de '+item.title+' e marque o que deseja usar.'})
 const choices=[]
 function option(parent,input,key,value){
 if(!value)return
 const l=parent.createEl('label',{cls:'echo-check'}),b=check343(l)
 b.checked=input?!input.value.trim():!path.value&&!blob
 l.createEl('span',{text:key+' · '+value+(input?.value&&input.value!==value?'   /   Atual · '+input.value:'')})
 choices.push({b,input,value})
 }
 option(body,name,'Nome',item.title);option(body,country,'Nacionalidade',item.place)
 if(!unknown669.checked)option(body,born,'Nascimento',item.birth);option(body,died,'Falecimento',item.death)
 const area=body.createDiv()
 let photo,preview,closed=false
 dialog.onClose=()=>{closed=true;if(preview)URL.revokeObjectURL(preview)}
 const file='File:'+item.pic
 const apply22=button(body,'Aplicar Seleção',()=>{
 const use=choices.filter(x=>x.b.checked)
 if(!use.length)return new Notice('Marque pelo menos um campo.')
 if(!use.some(x=>x.input===name)&&name177(item.title)!==name177(name.value)&&!nameMatch22(item.e,name.value)&&personId202({source})!==item.id)return new Notice('Confira o nome antes de usar os dados de outra pessoa.')
 if(personId202({source})&&personId202({source})!==item.id)return new Notice('Confira o autor. A ficha já está vinculada a outra pessoa.')
 if([[born,item.birth],[died,item.death]].some(([input,value])=>value&&input.value.trim()&&!datesMatch22(launch(input.value),launch(value))&&!use.some(x=>x.input===input)))return new Notice('Há datas diferentes na ficha. Confira a pessoa selecionada.')
 for(const x of use){
 if(x.input){x.input.value=x.value;if(x.input===born)born.oninput();if(x.input===field)field.dispatchEvent(new Event('input',{bubbles:true}))}
 else{path.set('');showPhoto(photo,null);credit='https://commons.wikimedia.org/wiki/'+encodeURIComponent(file)}
 }
 source='https://www.wikidata.org/wiki/'+item.id
 dialog.close();box.close()
 })
 dialog.open()
 apply22.disabled=true
 area.createEl('small',{text:'Buscando retrato e biografia…'})
 const [bio,picture]=await Promise.all([
 field.value.trim()?null:bio22(item.e,item.page,item.title).catch(()=>null),
 photoUnknown.checked?null:portrait22(item.pic,item.page).catch(()=>null)
 ])
 if(closed)return
 apply22.disabled=false
 area.empty()
 if(bio)option(area,field,'Biografia',bio)
 if(!picture){if(item.pic)area.createEl('small',{text:'Retrato indisponível.'});return}
 photo=picture
 const img=panelImage(area)
 img.src=preview=URL.createObjectURL(photo);img.alt='Prévia do retrato';img.style.cssText='display:block;max-height:120px;max-width:100%;margin:8px auto'
 option(area,null,'Retrato',path.value||blob?'Substituir imagem atual':'Usar imagem')
 }
 if(smart){out.style.cssText='max-height:48vh;overflow:auto';h.createEl('style',{text:'.meta121>div:nth-child(3) button.pd-control{width:100%!important;height:auto!important;display:grid!important;text-align:left;justify-content:start;white-space:normal;padding:9px!important;margin-bottom:6px}'});const bottom=h.createEl('footer',{cls:'ph-foot foot121'});bottom.style.cssText='justify-content:flex-end;margin-top:10px';button(bottom,'Cadastro Manual',()=>{name.value=q.value.trim();box.close();d.open()})}
 box.open();q.focus();if(q.value.trim())search()
 }
 const lookup=button(d.titleEl,'Completar',()=>searchAuthor176())
 lookup.addClass('complete121');lookup.addClass('author618')
 lookup.setText('');setIcon(lookup,'wand-sparkles');lookup.createEl('span',{text:'Completar'})
 org200.onchange()
 c.createEl('style',{text:'.ph-form-modal .modal-title button.author618.pd-control{margin-inline-start:10px!important;color:var(--text-accent,#b58af9)!important;border:1px solid #b58af970!important;background:#b58af912!important;box-shadow:none!important;border-radius:6px!important;height:28px!important;padding:3px 9px!important}.ph-form-modal .modal-title button.author618.pd-control:hover{background:#b58af926!important}'})
 d.onClose=()=>{revision++;if(url)URL.revokeObjectURL(url)}
 if(f)action(foot,'trash-2','Excluir',async()=>{
 if(!await ask(this.app,'Excluir Autor?','Remover os dados da ficha? As obras mantêm a autoria e o nome continuará na lista enquanto houver obras vinculadas.'))return
 if(await v.read(f)!==original)return new Notice('Reabra a ficha alterada.')
 await v.trash(f,false);d.close();this.refresh()
 }).addClass('p9-trash')
 button(foot,'Fechar',()=>d.close())
 const save=button(foot,'Salvar',async()=>{
 if(save.disabled)return
 save.disabled=true
 try{
 const title=name.value.trim(),b=unknown669.checked?'':launch(born.value),e=launch(died.value)
 if(!clean(title)||!validLife821({born:b,died:e}))throw Error('Confira o nome e as datas.')
 const key=a?authorId(a):folded(title)
 const incoming177={title,country:country.value,source,born:b,died:e}
 if([...authors240.values()].some(o=>o!==a&&(authorId(o)===folded(title)||name177(o.name)===name177(title)||reverse177(title)===name177(o.name)&&pair177(incoming177,{...o.m,title:o.name}))))throw Error('Este autor já aparece em Autores. Confira também a ordem do nome.')
 let portrait=photoUnknown.checked?'':path.value.trim()
 if(portrait&&!portraitFile984(v,portrait))throw Error('Confira o caminho da imagem.')
 if(blob&&!photoUnknown.checked){
 blob=await auto830(v,blob,true,true,org200.checked||!!m.logo200)
 const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[blob.type]
 if(!ext||blob.size>20971520)throw Error('Use JPG, PNG ou WebP de até 20 MB.')
 if(!await v.adapter.exists('Anexos'))await v.createFolder('Anexos')
 if(!await v.adapter.exists('Anexos/Retratos'))await v.createFolder('Anexos/Retratos')
 portrait='Anexos/Retratos/'+clean(title)+'-'+Date.now()+'.'+ext
 const saved=await v.createBinary(portrait,await blob.arrayBuffer())
 if(originalPhoto&&saved)try{await remember(v,saved,originalPhoto)}catch{new Notice('Retrato salvo sem cópia do original.')}
 }
 const data={type:'ph-author',title,creatorKey:key,organization:org200.checked,country:country.value.trim(),born:b,birthUnknown:unknown669.checked,died:e,summary:field.value.trim(),portrait,portraitShape267:path.shape,...(personId202({source})?{personId202:personId202({source})}:{}),presetPhoto:!photoUnknown.checked&&presetPhoto,photoLabel:!photoUnknown.checked&&(presetPhoto||portrait===String(m.portrait||''))?m.photoLabel||'':'',portraitUnknown200:photoUnknown.checked&&!portrait,...(portrait!==String(m.portrait||'')||photoUnknown.checked?{logo200:false,portraitFocus200:''}:{})}
 if(f){await v.process(f,s=>{if(s!==original)throw Error('A ficha mudou. Reabra o editor.');const doc=splitDoc(s);return writeDoc({...doc.m,...data},doc.body)})
 await syncPage671(this.app,f,title)
 }
 else{
 if(!await v.adapter.exists('Autores'))await v.createFolder('Autores')
 await v.create('Autores/'+clean(title)+'.md',writeDoc(data,''))
 queue666(this,data,v.getAbstractFileByPath("Autores/"+clean(title)+".md"))
 }
 d.close();this.refresh();new Notice('Autor salvo.')
 }catch(err){new Notice(err.message);save.disabled=false}
 },true)
 if(a)d.open();else searchAuthor176(true)
}


const authors=(visible,field='author126',catalog=people)=>{
 const inShelf=new Set(visible.map(x=>x.source22||x))
 const d=dialog('Autores e Criadores'),h=d.contentEl,q=search9(h,field==='groupAuthor252'?'Buscar Autoria ou Coleção':'Buscar Autoria ou Obra'),o=h.createDiv({cls:'authorResults126'})
 h.addClass('authorPanel126');d.modalEl.addClass('authorDialog126')
 q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();if(o.childElementCount===1)o.querySelector('button')?.click()}}
 q.oninput=()=>{o.empty();o.scrollTop=0;for(const {name,books,m} of [...catalog.values()].map(a=>({...a,books:a.books.filter(x=>inShelf.has(x))})).filter(a=>a.books.length).sort((a,b)=>a.name.localeCompare(b.name,'pt')))if(matchesText(q.value,name,...books.map(title)))tile(o,name,books.length===1?title(books[0]):books.length+(field==='groupAuthor252'?' coleções':' obras'),m?.organization?'building-2':'user-round',P,()=>{d.close();p[field]=name;p.limit=this.size;redraw()})
 if(!o.childElementCount)o.createDiv({text:'Nenhuma autoria encontrada.'})};q.oninput()
}
const favKey=(x,review)=>[x.root700?.f.path||x.f.path,review?'review':['work','collection','ph-author'].includes(x.m.type)?x.m.type:'note']
const favMatch177=(path,x)=>path===(x.root700?.f.path||x.f.path)||(x.m.type==='ph-author'&&path.startsWith('@autor/')&&'@autor/'+idx177.key(path.slice(7))===x.f.path)
const favorite=(x,r)=>this.settings.stars12?.some(([path,k])=>favMatch177(path,x)&&k===favKey(x,r)[1])
const first162='Favoritos Primeiro'
 const favOrder162=(a,b)=>Number(!!favorite(b))-Number(!!favorite(a))
 const star=(host,x,r)=>{
 const on=favorite(x,r),b=action(host,'star',on?'Desfavoritar':'Favoritar',()=>{
 const set=this.settings.stars12??=[]
 if(on)this.settings.stars12=set.filter(([path,k])=>!favMatch177(path,x)||k!==favKey(x,r)[1])
 else set.push(favKey(x,r))
 this.save();redraw()})
 b.addClass('echo-star');b.setAttribute('aria-pressed',String(!!on))
}
const corner161=(host,x,review=false)=>{
 const wrap=host.createDiv({cls:'corner161'})
 star(wrap,x,review)
 partnerBadge240(wrap,mark240(x))

 return wrap
}
const batchDialog240=(x,vs,plan)=>{
 if(product570(x.m.format||vs[0]?.m.format))return manual1517(this,'obra',x.f,false,x.m.creator,!!x.m.partner240)
 const anime=animeGroup215(x.m,vs),numbered=volumes22(x.m,vs)
 const d=dialog((!numbered?'Adicionar Títulos · ':'Adicionar Volumes · ')+title(x)),box=d.contentEl
 d.modalEl.addClass('ph-form-modal');box.addClass('ph-form');box.addClass('batch121')
 const heart240=partnerHeader240(d.titleEl,d.titleEl.textContent,!!x.m.partner240,'Lote da minha namorada',()=>{},'partner-batch240')
 heart240.disabled=true
 const fields=box.createDiv({cls:'ph-fields'}),c=fields.createDiv({cls:'ph-line ph-pair'})
 const numbers=formField(c,'Volumes a Cadastrar',ranges(plan.blank.slice(0,50))||(!x.m.total?String(plan.end+1):''))
 numbers.placeholder='1-4, 7, 9'
 const fmt=formField(c,'Formato',vs[0]?.m.format||x.m.format||'Livro',media.filter(t=>!game(t)&&!product570(t)).concat(['Jogo']))
 const second=fields.createDiv({cls:'ph-line ph-pair'})
 const platform=formField(c,'Plataforma',vs[0]?.m.platform||'Outra',['Nintendo','PlayStation','Xbox','Steam','Mobile','Outra'])
 fmt.onchange=()=>{applyLabels32(fmt.value,creator);numbers.parentElement.firstElementChild.setText(!numbered||!volumes22({format:fmt.value},[])?'Posições na Coleção':'Volumes a Cadastrar');platform.parentElement.hidden=!game(fmt.value);ac.parentElement.hidden=!collect(fmt.value);second.style.gridTemplateColumns=collect(fmt.value)?'1fr 1fr':'1fr'}
 const creator=formField(second,labels32(fmt.value)[0],x.m.creator||vs[0]?.m.creator||''),ac=formField(second,'Acervo','Wishlist',['Wishlist','Tenho'])
 fmt.onchange()
 for(const el of [fmt,platform,numbers,creator,ac])master(el,el.tagName==='SELECT'?'select':'input')
 const foot=box.createDiv({cls:'foot121'}),report=foot.createEl('small')
 numbers.oninput=()=>{try{const n=parseVolumes(numbers.value).filter(i=>!vs.some(w=>+w.m.volume===i)).length;report.setText(n+' novos · até 50 por vez')}catch{report.setText('Use 1-4, 7, 9 · até 50 por vez')}};numbers.oninput()
 button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Cadastrar',async()=>{
 save.disabled=true;let count=0
 try{
 const nums=parseVolumes(numbers.value),v=this.app.vault
 const used=new Set([...vs,...members22(this.rows(),x.f.path)].map(w=>+w.m.volume))
 const todo=nums.filter(n=>!used.has(n))
 if(x.m.total&&todo.length+vs.length>+x.m.total)throw Error('Confira o total e as obras existentes.');if(!todo.length)throw Error('Essas posições já estão preenchidas.')
 if(x.m.total&&todo.some(n=>n>+x.m.total))throw Error('Aumente o total da coleção antes de incluir essas obras.')
 if(!await ask(this.app,collect(fmt.value)?'Cadastrar em '+ac.value+'?':'Adicionar à coleção?',title(x)+' · '+ranges(todo)))return
 if(!v.getAbstractFileByPath('Obras'))await v.createFolder('Obras')
 const pool173=this.rows()
 if(!pool173.some(g=>g.f.path===x.f.path&&!!g.m.partner240===!!x.m.partner240))throw Error('A coleção mudou. Reabra a ficha.')
 for(const n of todo){
 const found173=await choose173(this,pool173,x.m,{manual22:true,volume:n,author:creator.value.trim(),format:fmt.value})
 if(found173===false)continue
 if(found173){await link173(this,found173,x,n);count++;continue}
 const rawTitle=x.m.title||x.f.basename,name=rawTitle+' '+n,stem22='Obras/'+(clean(rawTitle).slice(0,75)||'Obra')+' - '+n
 let path=stem22+'.md',number22=1
 while(await v.adapter.exists(path))path=stem22+' ('+(++number22)+').md'
 const m={...(x.m.phExample161?{phExample161:true}:{}),type:'work',title:name,addedAt360:Date.now(),collection:x.f.path,format:fmt.value,creator:creator.value.trim(),category:categoryOf(fmt.value),volume:String(n),date:date(),status:states[2],...(collect(fmt.value)?{owned:ac.value==='Tenho',wishlist:ac.value==='Wishlist'}:{})}
 if(game(fmt.value))m.platform=platform.value
 if(x.m.publisher&&(x.m.format===fmt.value||anime&&screen21(fmt.value)))m.publisher=x.m.publisher
 if(anime&&screen21(fmt.value))screenSave21(m,'',true)
 fillEdition230(m)
 const code222=language222(m,pool173)
 if(code222)saveLanguage222(m,'',code222)
 await v.create(path,writeDoc(m,'## Histórico\n\n'+block(date(),states[2],'',{initial:true,time:clock()})));count++
 queue666(this,m)
 }
 d.close();new Notice(count215(count,!numbered||!volumes22({format:fmt.value},[]))+(count===1?' adicionado.':' adicionados.'))
 }catch(e){report.setText(count+' adicionados · '+e.message)}finally{save.disabled=false;this.refresh()}
 },true)
}
const magic=()=>{
 const row=root.createDiv({cls:'echo-duo'})
 const card=(name,ic,c)=>{
 const b=row.createEl('button',{cls:'echo-orb'});b.style.setProperty('--glow',c)
 const cap=b.createDiv();icon(cap,ic,c);cap.createEl('strong',{text:name})
 return [b,b.createDiv({cls:'echo-verse'}),b.createEl('small')]
 }
 const [echo,quote,by]=card('Ecos','sparkles',P)
 const past=notes.filter(x=>x.m.date<date()).map(x=>({x,d:x.m.date}))
 for(const x of works)if(x.m.review?.trim()&&(x.m.reviewDay||x.m.date)<date())past.push({x,d:x.m.reviewDay||x.m.date,review:true})
 const day=+date().replaceAll('-','')
 past.sort((a,b)=>Number(b.d.slice(5)===date().slice(5))-Number(a.d.slice(5)===date().slice(5))||a.x.f.path.localeCompare(b.x.f.path))
 const same=past.filter(e=>e.d.slice(5)===date().slice(5)),pool=past
 let index=day%(same.length||pool.length||1)
 async function evoke(){
 const e=pool[index]
 if(!e){quote.setText('Suas palavras de outros dias vão aparecer aqui.');by.setText('Abrir Diário');echo.onclick=()=>go('Diário');return}
 echo.onclick=()=>locate(e.x,null,e.review);by.setText(title(e.x)+' · '+stamp(e.d));markedTitle240(by,e.x)
 try{const s=e.review?e.x.m.review:splitDoc(await cached(e.x.f)).body
 if(pool[index]===e)quote.setText(s.replace(/[*_#>]/g,'').trim()||title(e.x))}catch{quote.setText(title(e.x))}
 }
 evoke()
 if(pool.length>1)action(row,'refresh-cw','Outro Eco',()=>{index=(index+1)%pool.length;evoke()}).addClass('rotate121')
}
const languageGroups668=new Map()
const workMark668=(host,m)=>languageMark668(host,language222(m,all,'',null,languageGroups668))
const release123=(host,m)=>{
 if(m.releaseStatus==='announced'&&!m.release){host.createEl('span',{text:' · Anunciado'});return}
 if(!m.release||!validLaunch(m.release))return
 const dateText=stamp(m.release)
 const t=host.createEl('time',{text:' · '+dateText})
 quietField657(t,'Lançamento · '+dateText)
}
const activityStyle252=()=>!hasPanelStyle1030(root.ownerDocument,'activity252')&&mountPanelStyle1030(this,root.ownerDocument,'activity252',`
 .ph-home .updates650{display:grid;gap:8px;container-type:inline-size}
 /* Baralho de eventos: a frente conserva toda a geometria da linha normal.
    As cartas traseiras começam recuadas e usam a mesma largura e altura. */
 .ph-home .updates650{isolation:isolate;overflow:visible}
 .ph-home.ph-home .updates650>button.activityDeck1032{position:relative;overflow:visible!important;isolation:isolate;transform:none!important;filter:none!important;--deckShift1032:12px;--deckAngle1032:.28deg}
 /* Fundo opaco também no hover/foco/pressão: as cartas de trás não podem
    atravessar a face frontal quando a regra global colore botões com transparência. */
 .ph-home.ph-home .updates650>button.activityDeck1032:is(:hover,:focus-visible,:active){
  --ph-hover:var(--ink650);
  --deckHoverBase1039:color-mix(in srgb,var(--ink650) 10%,#111012);
  background-color:var(--deckHoverBase1039)!important;
  background-image:linear-gradient(105deg,color-mix(in srgb,var(--ink650) 10%,var(--deckHoverBase1039)),var(--deckHoverBase1039) 80%)!important;
  border-color:color-mix(in srgb,var(--ink650) 84%,transparent)!important
 }
 .ph-home .activityDeck1032>.eventDeckBack1032,.ph-home .eventDeckBack1032::before,.ph-home .eventDeckBack1032::after{position:absolute;inset:-1px;box-sizing:border-box;border:1px solid color-mix(in srgb,var(--ink650) 37%,#19171b);border-radius:inherit;background:linear-gradient(105deg,color-mix(in srgb,var(--ink650) 10%,transparent),transparent 80%),#161417;pointer-events:none;transform-origin:left center;transition:opacity .18s ease;z-index:-1}
 /* Camadas explícitas: o corpo original do botão pode se tornar um contexto
    de empilhamento no hover. A face opaca acima das cartas garante a mesma
    aresta frontal de 1px, independentemente desse contexto ou do tema. */
 .ph-home .activityDeck1032>.eventDeckBack1032{z-index:0;transform:translateX(calc(var(--deckShift1032) * .42)) rotate(.07deg)}
 .ph-home.ph-home .updates650>button.activityDeck1032>.eventDeckFace1040{
  position:absolute;inset:-1px;box-sizing:border-box;z-index:1;pointer-events:none;
  border:inherit!important;border-radius:inherit!important;
  background-image:inherit!important;background-color:#111012!important;
  background-position:inherit;background-size:inherit;background-repeat:inherit;
  background-origin:border-box;background-clip:border-box;box-shadow:none!important
 }
 .ph-home.ph-home .updates650>button.activityDeck1032>:is(.ph-icon,.copy650){position:relative;z-index:2}
 .ph-home .eventDeckBack1032::before,.ph-home .eventDeckBack1032::after{content:""}
 .ph-home .eventDeckBack1032::before{transform:translateX(calc(var(--deckShift1032) * .58)) rotate(calc(var(--deckAngle1032) * -1))}
 .ph-home .eventDeckBack1032::after{transform:translateX(calc(var(--deckShift1032) * .28)) rotate(var(--deckAngle1032))}

 @container(max-width:510px){.ph-home.ph-home .updates650>button.activityDeck1032{--deckShift1032:6px;--deckAngle1032:.2deg}}
 .ph-home .activityDeck1032.eventDeckOpen1032>.eventDeckBack1032{opacity:0;transform:none}
 .ph-home.ph-home .updates650>button.activityDeck1032>.copy650.timelineCopy451>.timelineLine451{flex-wrap:nowrap!important;overflow:hidden;white-space:nowrap}
 .ph-home.ph-home .updates650>button.activityDeck1032>.copy650.timelineCopy451>.timelineLine451>:is(strong,small){overflow:hidden;text-overflow:ellipsis;white-space:nowrap!important}
 .ph-home.ph-home .updates650>button.activityDeck1032>.copy650.timelineCopy451>.timelineLine451>strong{flex:0 1 auto!important}
 .ph-home.ph-home .updates650>button.activityDeck1032>.copy650.timelineCopy451>.timelineLine451>small{flex:0 1 auto!important}
 @media(prefers-reduced-motion:no-preference){
  .ph-home .updates650>button.eventDeckMember1032{animation:eventDeckReveal1032 .16s ease-out}
  @keyframes eventDeckReveal1032{from{opacity:.25;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
 }
 @media(prefers-reduced-motion:reduce){.ph-home .activityDeck1032>.eventDeckBack1032,.ph-home .eventDeckBack1032::before,.ph-home .eventDeckBack1032::after{transition:none}}

 .ph-home .resume650{display:flex;flex-wrap:wrap;gap:26px 8px;align-items:stretch;container-type:inline-size;min-width:0}
 .ph-home .resume650:not(:empty){padding-block:8px;overflow:visible}
 .ph-home .resume650>div{flex:1 1 min(100%,260px);max-width:100%;box-sizing:border-box}
 .ph-home .resume650.buy290>div{flex-basis:min(100%,max(260px,calc((100% - 8px)/2)))}
 .ph-home .resume650>div,.ph-home .updates650>button{
 --edge:color-mix(in srgb,var(--decorInk351,var(--ink650)) 22%,#19171b);
 display:flex;align-items:center;gap:10px;min-width:0;border-radius:9px;border:1px solid var(--edge)!important;
 background:linear-gradient(105deg,color-mix(in srgb,var(--decorInk351,var(--ink650)) 10%,transparent),transparent 80%),#111012!important;
 transition:border-color .18s,filter .2s;box-shadow:none!important}
 .ph-home :is(.resume650,.updates650)>:is(:hover,:focus-within){border-color:color-mix(in srgb,var(--ink650) 60%,#19171b)!important}
 .ph-home .resume650>div{padding:0 6px 0 12px;overflow:visible;display:grid;grid-template-columns:minmax(0,1fr) 1px 40px;grid-template-rows:repeat(2,minmax(35px,1fr));gap:0}
 .ph-home .resume650:is(.continue290,.buy290,.launches25)>div{padding-inline-end:2px;grid-template-columns:minmax(0,1fr) 1px 36px}
 .ph-home .resume650>div::after{content:"";grid-area:1/2/3/3;height:70%;background:color-mix(in srgb,var(--decorInk351,var(--ink650)) 22%,transparent)}
 .ph-home .resume650>div>.open650{grid-area:1/1/3/2}
 .ph-home .resume650>div>.ph-action{grid-area:2/3;justify-self:center;align-self:start}
 .ph-home .resume650>div>.focus660{grid-row:1;align-self:end}
 .ph-home .resume650 .open650 .copy650{margin-inline-end:7px}
 .ph-home .resume650 .track650{border-radius:999px}
 .ph-home .resume650 button,.ph-home .updates650>button{box-sizing:border-box;margin:0!important;height:auto!important;white-space:normal;cursor:pointer;text-align:left}
 .ph-home.ph-home .resume650>div>button:is(.open650,.ph-action){overflow:visible!important;border-radius:0!important;border:none!important;background:transparent!important;padding:0!important;box-shadow:none!important;min-width:0}
 .ph-home .resume650 .open650{display:flex;align-items:center;gap:8px;flex:1;justify-content:flex-start}
 .ph-home .resume650 .open650>div:first-child{flex:none;margin-block:-7px;overflow:visible}
 .ph-home .resume650 img{display:block;width:56px;height:84px;object-fit:cover;border-radius:4px;box-shadow:0 4px 10px #0007}
 .ph-home .resume650 button:focus-visible{outline:1px solid var(--ink650);outline-offset:2px}
 .ph-home .resume650 .copy650{padding-block:5px;gap:2px;line-height:1.25}
 @media (prefers-reduced-motion:no-preference) and (any-pointer:fine){
 .ph-home .resume650 .open650>.artFrame270{transform-origin:50% 54%;rotate:0deg;transition:transform 300ms cubic-bezier(.22,.68,.26,1),rotate 280ms ease!important}
 .ph-home .resume650 .open650:is(:hover,:focus-visible)>.artFrame270{transform:translateY(-3%) scale(1.075);animation:sway629 680ms ease-in-out -340ms infinite alternate}
 }
 .ph-home.ph-home .resume650>div>button.ph-action{color:#71bba8!important;flex:none;width:36px!important;height:32px!important;display:grid;place-items:center}
 .ph-home .resume650 .ph-action svg{width:16px;height:16px}
 .ph-home.ph-home .resume650>div>button.ph-action.focus660{color:var(--ink650)!important}
 .ph-home .resume650 .focus660:not(:hover,:focus-visible,:active) svg{opacity:.86}
 .ph-home .resume650>div>.deferAction291{grid-area:1/3;align-self:end;justify-self:center}
 .ph-home.ph-home .resume650>div>button.ph-action.deferAction291{color:#b58af9!important}
 .ph-home .resume650:is(.buy290,.launches25)>div>.buyAction290{grid-area:2/3;align-self:start;justify-self:center}
 .ph-home.ph-home .ph-section.homeSection291{min-height:26px}
 .ph-home .ph-section.homeSection291::after{margin-inline-end:95px!important}
 .ph-home .homeTools291{grid-area:1/3;justify-self:end;display:flex;align-items:center;gap:5px;z-index:1;background:var(--background-primary);padding-inline-start:4px}
 .ph-home.ph-home .homeTools291>button.pd-control{
  display:grid!important;place-items:center;width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;max-width:26px!important;max-height:26px!important;
  position:relative;margin:0!important;padding:0!important;box-sizing:border-box;border:1px solid color-mix(in srgb,var(--toolInk291,var(--text-muted)) 27%,var(--background-modifier-border))!important;
  border-radius:5px!important;background:var(--background-primary)!important;color:var(--toolInk291,var(--text-muted))!important;box-shadow:none!important
 }
 .ph-home.ph-home .homeTools291>button.pd-control.active291{border-color:color-mix(in srgb,var(--toolInk291) 58%,var(--background-modifier-border))!important;background:color-mix(in srgb,var(--toolInk291) 8%,var(--background-primary))!important}
 .ph-home.ph-home .homeTools291>button.pd-control:is(:hover,:focus-visible){border-color:var(--toolInk291,var(--text-muted))!important}
 .ph-home .homeTools291 .ph-icon{display:grid;place-items:center;pointer-events:none}
 .ph-home .homeTools291 .ph-icon>svg{display:block;width:15px!important;height:15px!important}
 .ph-home .homeTools291 button::after{content:"";position:absolute;inset:-4px}
 .ph-home .copy650 small:empty{display:none}
 .ph-home .resume650 .copy650>small.homeAuthor291{color:#83bbae}
 .ph-home .resume650 .copy650>.buyReason290,.ph-home .resume650.launches25 .copy650>time{color:var(--ink650);font-size:12px;font-weight:500;line-height:1.35}
 .ph-home .copy650 .resumeProgress291{display:flex;align-items:center;gap:6px;min-width:0;line-height:1.2;margin-top:3px}
 .ph-home .copy650 .resumeProgress291 .track650{flex:1;min-width:10px;height:3px;margin:0}
 .ph-home .resumeProgress291 :is(.consumed291,.percent291){font-size:11px;white-space:nowrap;flex:none;font-variant-numeric:tabular-nums}
 .ph-home .copy650 .resumeProgress291 .percent291{text-align:right;color:var(--ink650);font-weight:500}
 .ph-home .resume650 .empty291{width:100%;text-align:center;color:var(--text-muted);font-size:12px}

 @container(max-width:320px){.ph-home .ph-section.homeSection291::after{margin-inline-end:60px!important}}

 .ph-home.ph-home .resume650:is(.buy290,.launches25)>div>.buyAction290{color:var(--ink650)!important}
 .ph-home.ph-home .resume650.launches25>div>button.ph-action:disabled{color:var(--text-muted)!important;opacity:.4;cursor:default}
 .ph-home .resume650.buy290 .buyReason290{color:var(--ink650);font-weight:500}
 .ph-home.ph-home .resume650 .copy650 strong{font-size:12px!important;line-height:1.25;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere}
 .ph-home.ph-home .resume650 .copy650>small{font-size:11px!important;line-height:1.25;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere}
 .ph-home.ph-home .resume650 .copy650>time{font-size:11px!important;line-height:1.25;min-width:0;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
 .ph-home.ph-home .resume650 .copy650>time>span:not(.ph-icon){min-width:0;white-space:normal!important;overflow-wrap:anywhere}
 .ph-home.ph-home .resume650 .copy650 .resumeProgress291{gap:4px}
 .ph-home.ph-home .resume650 .copy650 .resumeProgress291 :is(.consumed291,.percent291){font-size:10.5px!important}
 .ph-home.ph-home .updates650 .copy650{white-space:normal;flex-wrap:wrap;overflow:visible;gap:4px 7px;line-height:1.25}
 .ph-home.ph-home .updates650 .copy650 :is(strong,small,div){font-size:11px!important;overflow:visible;text-overflow:clip;white-space:normal;overflow-wrap:anywhere;max-width:none}
 .ph-home.ph-home .updates650 .copy650 strong{font-size:12px!important}
 .ph-home.ph-home .updates650 .copy650 time{font-size:10.5px!important}


 .ph-home .resume650 .ph-action:hover svg{filter:saturate(1.4) brightness(1.15)}
 .ph-home .updates650>button{width:100%;padding:8px 12px!important;display:grid!important;grid-template-columns:18px minmax(0,1fr)}
 .ph-home .updates650 .ph-icon svg{width:16px;height:16px}
 .ph-home .copy650{flex:1;min-width:0;display:grid;gap:3px;text-align:left;line-height:1.35;overflow-wrap:anywhere}
 .ph-home .copy650 strong{color:var(--text-normal);font-size:13px;font-weight:600}
 .ph-home .copy650 small,.ph-home .copy650 time{font-size:11px;color:var(--text-muted);font-variant-numeric:tabular-nums}
 .ph-home .copy650 time{white-space:nowrap}
 .ph-home.ph-home .updates650 .copy650{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:4px 9px;align-items:start;white-space:normal;overflow:visible}
 .ph-home.ph-home .updates650 .copy650 header{display:contents}
 .ph-home.ph-home .updates650 .copy650 header strong{grid-column:1;grid-row:1;min-width:0;white-space:normal;overflow-wrap:anywhere}
 .ph-home.ph-home .updates650 .copy650 time{grid-column:2;grid-row:1;margin:0;white-space:nowrap;align-self:start;justify-self:end;font-size:10.5px!important}
 .ph-home.ph-home .updates650 .copy650 small{grid-column:1/-1;min-width:0;max-width:none;white-space:normal;overflow-wrap:anywhere;line-height:1.25}
 .ph-home.ph-home .updates650 .copy650 small::before{content:none}
 .ph-home.ph-home .updates650 .copy650 .activityComment313{grid-column:1/-1;display:block!important;white-space:pre-wrap!important;overflow:visible;line-height:1.5;font-size:11px!important;overflow-wrap:anywhere;max-width:none}
 .ph-home.ph-home .updates650 .copy650 small span{display:inline!important;white-space:normal}
 .ph-home.ph-home .updates650>button:has(.activityComment313){align-items:start}
 .ph-home.ph-home .updates650>button:has(.activityComment313)>.ph-icon{margin-top:2px}
 /* Compact ordinary rows preserve their original inline presentation on desktop. */
 @container(min-width:510px){
  .ph-home.ph-home .updates650 .copy650:not(:has(.activityComment313)){display:flex!important;align-items:baseline;flex-wrap:wrap;gap:4px 7px}
  .ph-home.ph-home .updates650 .copy650:not(:has(.activityComment313)) time{order:2;margin-inline-start:auto;flex:none}
 }
 .ph-home .copy650>div{font-size:12px;color:var(--text-muted);line-height:1.5}
 .ph-home .copy650 .track650{height:3px;background:#ffffff1a;border-radius:4px;margin-top:5px;overflow:hidden}
 .ph-home .track650 i{display:block;height:100%;background:var(--ink650);border-radius:inherit}
 .ph-home .copy650 em{color:var(--state650);font-style:normal}
 `)
 const preview=(el,text)=>{if(text?.trim())el.createDiv({cls:'activityComment313',text:text.trim()})};
const activityNotes252=new WeakMap()
const showTimelinePreview1036=(flow,event,source,owner)=>{
 const task=timelinePreview451(flow,source,(target,text)=>{
  if(p.md!==owner)return
  const ticket=deferScroll24(p)
  return Promise.resolve().then(()=>MarkdownRenderer.render(this.app,text,target,event.x.f.path,owner)).finally(()=>finishLocalScroll24(p,ticket))
 })
 return task
}
const activityCard252=(out,event,owner,timeline=false)=>{
 const {x,d,time,rec,review,body}=event
 const row=scrollKey24(out.createEl('button'),'event',x.f.path,review?'review':rec?.data?.id||rec?.index||d,time)
 row.addClass('activityRow452')
 if(timeline)row.addClass('p9-event')
 row.type='button'
 row.onclick=()=>locate(x,rec,review)
 gray160(row,x)
 const [ic,c,label]=review?['feather',Y,'Resenha']:ratingEvent450(rec)?['star',Y,'Avaliação']:mediaTone213(x.m)||kinds[x.m.type]
 row.style.setProperty('--ink650',c);icon(row,ic,c)
 const info=row.createDiv({cls:'copy650 timelineCopy451'}),flow=info.createDiv({cls:'timelineLine451'})
 markedTitle240(flow.createEl('strong',{text:title(x)}),x)
 const clock=timeline?time:[stamp(d),time].filter(Boolean).join(' · ')
 if(clock)info.createEl('time',{text:clock})
 const detail=flow.createEl('small')
 const state=rec&&!ratingEvent450(rec)?normalize(rec.status):null
 detail.style.setProperty('--state650',rec&&!ratingEvent450(rec)?eventTone921(rec):c)
 const status=ratingEvent450(rec)?'Avaliação':rec?[rec.repeat?'Revisita':'',eventLabel921(x.m,rec)].filter(Boolean).join(' · '):label
 detail.createEl('em',{text:status})
 const ref=ratingEvent450(rec)?ratingText450(rec.data):rec?epMark530(rec.data):lookup(x.m.work)&&title(lookup(x.m.work))
 const episode=episodeTimeline451(rec)
 const summary=[review?x.m.reviewTitle:ref,timeline&&!autoEp530(rec?.data)&&episode.inline].filter(Boolean).join(' · ')
 if(summary)detail.createEl('span',{text:' · '+summary})
 if(!timeline&&x.m.type==='work')workMark668(detail,x.m)
 if(timeline){
  const heading=rec?.data.heading
  quiet657(row,[title(x),stamp(d),time,status,summary,heading].filter(Boolean).join(' · '))
  if(review||rec){
   if(!ratingEvent450(rec)){
    showTimelinePreview1036(flow,event,review?x.m.review:[episode.preview,rec.text].filter(Boolean).join(rec.text?.includes('\n')?'\n':' · '),owner)
   }
  }
  else if(body!=null)showTimelinePreview1036(flow,event,body,owner)
  else activityNotes252.set(event,flow)
 }
 return row
}
const activityDeckCard1032=(out,item,owner,timeline=false)=>{
 if(!item.deck1032)return activityCard252(out,item,owner,timeline)
 const {rows,ref,type,kind,season}=item,first=rows[0],count=rows.length
 const ratings=kind==='rating',pair=type==='pair'
 const [ic,c]=ratings||pair?['star',Y]:mediaTone213(first.x.m)||kinds[first.x.m.type]
 const row=scrollKey24(out.createEl('button'),'event-deck',item.key)
 row.type='button';row.addClass('activityRow452');row.addClass('activityDeck1032')
 if(timeline)row.addClass('p9-event')
 row.style.setProperty('--ink650',c)
 const back=row.createEl('span',{cls:'eventDeckBack1032'});back.setAttribute('aria-hidden','true')
 const face=row.createEl('span',{cls:'eventDeckFace1040'});face.setAttribute('aria-hidden','true')
 icon(row,ic,c)
 const info=row.createDiv({cls:'copy650 timelineCopy451'}),flow=info.createDiv({cls:'timelineLine451'})
 const name=title(ref)
 flow.createEl('strong',{text:name})
 const detail=flow.createEl('small')
 let label
 if(pair){
  const rated=rows.find(e=>ratingEvent450(e.rec))
  const done=rows.find(e=>!ratingEvent450(e.rec))
  label=eventLabel921(done.x.m,done.rec)+' · '+ratingText450(rated.rec.data)
 }else if(type==='episode'){
  const ns=rows.map(e=>Number(e.rec.data.episode530||autoEp530(e.rec.data)?.ep||e.rec.data.n)).sort((a,b)=>a-b)
  const continuous=ns.every((n,i)=>i===0||n===ns[i-1]+1)
  label='T'+season+' · '+(continuous?'Ep. '+ns[0]+'–'+ns.at(-1):count+' episódios')+(ratings?' · Avaliados':'')
 }else{
  const noun=type==='edition'?'edições':type==='season'?'temporadas':rows.every(e=>e.x.m.volume!=null&&e.x.m.volume!=='')?'volumes':'obras'
  const state=ratings?'Avaliações':kind===states[2]?'Pendentes':kind===states[1]?'Concluídos':eventLabel921(first.x.m,first.rec)
  label=count+' '+noun+' · '+state
 }
 detail.style.setProperty('--state650',pair?tone(states[1]):ratings?Y:kind==='progress'?tone(states[0]):eventTone921(first.rec))
 detail.createEl('em',{text:label})
 const clock=timeline?item.time:[stamp(item.d),item.time].filter(Boolean).join(' · ')
 if(clock)info.createEl('time',{text:clock})
 const accessible=[name,label,stamp(item.d),item.time,count+' eventos'].filter(Boolean).join(' · ')
 // A dica visual é exclusivamente a mesma dica temática dos cards comuns.
 // O nome acessível não deve disparar uma segunda dica nativa do Obsidian.
 quiet657(row,accessible);hoverThemes30(row,ref);row.setAttribute('aria-expanded','false')
 let expanded=false,children=[]
 row.onclick=()=>localScroll24(root,()=>{
  if(p.md!==owner)return
  expanded=!expanded
  row.classList.toggle('eventDeckOpen1032',expanded);row.setAttribute('aria-expanded',String(expanded))
  if(expanded){
   let after=row
   for(const event of rows){
    const child=activityCard252(out,event,owner,timeline)
    child.addClass('eventDeckMember1032')
    after.after(child);after=child;children.push(child)
   }
  }else{children.forEach(child=>child.remove());children=[]}
 },row)
 return row
}

const launches121=({section291,pref,taste31,defer291,log9,homeRarity959})=>{
 const today=date(),releases=internalLaunches320(editions700,today,groups)
 if(!releases.length)return
 section291('launch',releases,releases)
 const visible=queueVisible291(releases,pref,taste31)
 const out=root.createDiv({cls:'resume650 launches25'})
 if(!hasPanelStyle1030(root.ownerDocument,'launches25'))mountPanelStyle1030(this,root.ownerDocument,'launches25',`
 .ph-home .launches25 .open650{width:100%;min-width:0}
 .ph-home .launches25 .copy650 :is(strong,small){white-space:normal;overflow-wrap:anywhere}
 .ph-home .launches25 .copy650 time{display:flex;white-space:normal;align-items:center;gap:5px;color:var(--ink650);font-size:12px;font-weight:500}
 .ph-home .launches25 time :is(.ph-icon,svg){display:flex;width:13px;height:13px;flex:none}
 .ph-home .launches25 .copy650 .launchSub323{color:var(--ink650);font-weight:500;font-size:11px}
 .ph-home .launches25 .copy650 .launchCredit323{display:flex;align-items:baseline;gap:3px 5px;flex-wrap:wrap;min-width:0}
 .ph-home .launches25 .copy650 .launchCredit323 .homeAuthor291{color:#83bbae}
 `)
 const collections=new Map(groups.map(g=>[g.f.path,g.m]))
 const launchActions=(row,x)=>{
 const m=x.m,group=collections.get(m.collection),info=x.launchInfo320,sub=x.launch320
 defer291(row,'launch',x)
 const kind=sub?(info.phase==='future'||!episodeAvailable320(m,sub.sn,sub.ep||1,today)?'wait':'record'):launchAction2120(m,info,today,group)
 if(kind==='buy'){
  const purchase=action(row,'shopping-bag','Comprar · '+title(x),e=>{
   e?.preventDefault();e?.stopPropagation();menu639(purchase,this,x.f,m)
  })
  purchase.addClass('buyAction290');purchase.setAttribute('aria-haspopup','menu')
 }else if(!product570(m.format)){
  const record=action(row,'list-plus',kind==='wait'?'Registro indisponível antes do lançamento ou sem acervo':'Registrar Progresso · '+title(x)+(sub?' · '+sub.label:''),()=>{if(kind==='record'){if(sub){const e=new Entry(this,'log',x.f);e.target174=sub.sn;e.open()}else log9(x)}})
  if(kind==='wait')record.disabled=true
 }
 }
 homeQueue292(root,out,visible,x=>{
 const m=x.m,info=x.launchInfo320,sub=x.launch320
 const col=(mediaTone213(m)||kinds.work)[1]
 const row=scrollKey24(out.createDiv(),'launch',queueIdentity320(x));hoverThemes30(row,x)
 homeRarity959(row,x)
 row.style.setProperty('--ink650',col)
 const go=row.createEl('button',{cls:'open650'})
 go.onclick=()=>open(x)
 const art=go.createDiv();cover(art,x)
 // Lançamentos sempre mostra as cores originais, inclusive antes da estreia.
 art.style.setProperty('filter','none','important')
 const copy=go.createDiv({cls:'copy650'})
 markedTitle240(copy.createEl('strong',{text:title(x)}),x)
 const credits=copy.createEl('small',{cls:'launchCredit323'})
 const names=creditNames1030(m.creator,display674)
 if(names.length)creditLine1030(credits.createSpan({cls:'homeAuthor291 creditInline1030'}),names)
 if(sub){if(names.length)credits.createSpan({text:'·'});credits.createSpan({cls:'launchSub323',text:sub.label})}
 if(!names.length&&!sub)credits.remove()
 const when=copy.createEl('time')
 when.dateTime=info.date
 icon(when,'calendar-days',col)
 const label=present(compactLaunch312(info))
 when.createEl('span',{text:label})
 quiet657(go,title(x)+' · '+label)
 launchActions(row,x)
 },p,'launch')
 if(!visible.length)out.createEl('small',{cls:'empty291',text:'Nenhuma recomendação.'})
}

 const openDiagnostics800=(view={})=>inspectVault(this,pickFocus,f=>{
 const a=[...authors240.values()].find(x=>x.f?.path===f.path)
 if(!a)return this.openNative(f)
 return editAuthor160(a,true)
 },view)
 const openSync800=()=>openDiagnostics800({sync800:true})
 let focusData1032
 const focusLists1032=()=>{
  if(focusData1032)return focusData1032
  const collectionMeta272=new Map(groups.map(g=>[g.f.path,g.m]))
  const abandoned209=new Set(groups.filter(g=>collection209(g.m,panelMembers1032(g.f.path)).status===states[4]).map(g=>g.f.path))
  const available209=abandoned209.size?works.filter(x=>!abandoned209.has(x.m.collection)):works
  const active=available209.filter(x=>x.m.status==='Em andamento'&&!seriesWaiting320(x.m)&&!wish25(x.m)&&!future261(collectionMeta272.get(x.m.collection),x.m,date()));
  return focusData1032={collectionMeta272,available209,active}
 }
 const pickFocus=()=>{
 const {active}=focusLists1032()
 const dlg=new Modal(this.app);dlg.titleEl.setText('Obra em Foco');const host=dlg.contentEl;host.addClass('ph-home');
 const q=search9(host,'Buscar Obra ou Autoria'),out=host.createDiv({cls:'p9-results'});
 const paint=(limit=40)=>{out.empty();const matches=[...active,...works.filter(w=>!active.includes(w))].filter(x=>fits(x,q.value));
 for(const x of matches.slice(0,limit))gray160(tile(out,title(x),[creditNames1030(x.m.creator,display674).join(' · '),x.m.format,x.m.volume&&volumes22(x.m,[])?'Vol. '+x.m.volume:''].filter(Boolean).join(' · '),...(mediaTone213(x.m)||kinds.work).slice(0,2),()=>{p.focus=this.settings.focus9=x.f.path;this.save();dlg.close();redraw()}),x);
 if(matches.length>limit)more254(out,()=>paint(limit+40));
 if(!matches.length)out.createDiv({text:'Nenhuma obra encontrada.'})};
 q.oninput=()=>paint();paint();dlg.open();q.focus?.()
 };

 if(!p.native){
 const head=root.createDiv({cls:'ph-head'});seal(head);const brand=head.createEl('button',{cls:'ph-name',text:'PHANTASMAGORIA'});brand.onclick=()=>go('Início');if(this.settings.subtitle!=='')head.createDiv({cls:'ph-sub',text:this.settings.subtitle??'Arquivo de Ecos'});









 const nav=root.createDiv({cls:'ph-nav'});
 partnerButton240(nav,scope240.include,'Mostrar também as coisas dela',show240,'partner-global240')
 for(const name of navTabs903)button(nav,name,()=>go(name),!current&&name===tab);
 const chron=action(nav,'clock','Cronologia',()=>go('Cronologia'))
 chron.classList.toggle('ph-selected',!current&&tab==='Cronologia');chron.setAttribute('aria-pressed',String(!current&&tab==='Cronologia'))
 if(!current&&tab==='Cronologia')chron.style.setProperty('color',G,'important')
 const tags810=action(nav,'tags','Tags',()=>go('Tags'))
 tags810.classList.toggle('ph-selected',!current&&tab==='Tags')
 tags810.setAttribute('aria-pressed',String(!current&&tab==='Tags'))
 if(!current&&tab==='Tags')tags810.style.setProperty('color',G,'important')
 const stat=action(nav,'bar-chart-3','Estatísticas',()=>go('Estatísticas'));if(tab==='Estatísticas')stat.addClass('ph-selected');
 const settingsKey=action(nav,'settings','Sistema',()=>go('Sistema'));
 settingsKey.addClass('ph-cog');
 syncDot834(this,settingsKey,filterAbort313.signal)
 if(tab==='Sistema'){settingsKey.addClass('ph-selected');settingsKey.setAttribute('aria-pressed','true');settingsKey.style.setProperty('color',G,'important')}
 action(nav,'plus','Adicionar',addMenu201);
 }
 if(hidden240){
  const host=root.createDiv({cls:'partner-hidden240'})
  if(p.native)action(host,'home','Início',()=>this.openNative(vault160.getAbstractFileByPath('Phantasmagoria.md')))
  host.createEl('span',{text:'Ficha Oculta'})
  partnerButton240(host,false,'Mostrar também as coisas dela',show240,'partner-reveal240')
  return
 }
 if(p.native&&!current&&!records160.some(a=>a.f.path===p.path)){root.createEl('p',{text:'Ficha indisponível. Confira o arquivo de origem.'});return}
 const prose=async(x,history=false)=>{
 const box=root.createDiv({cls:x.m.type==='collection'?'p7-summary':'ph-prose'}),scrollTicket=deferScroll24(p),owner=p.md;
 try{const src=await cached(x.f);
 const body=splitDoc(src).body.trim();
 if(!box.isConnected||p.md!==owner)return;
 const source=history?body.replace(/^## Histórico\s*/,''):body;
 if(!source){box.setText('');return}
 await MarkdownRenderer.render(this.app,source,box,x.f.path,owner)}catch{box.setText('Não foi possível ler a nota.')}finally{finishLocalScroll24(p,scrollTicket)}
 };
 const cover=(host,x,shape)=>{hoverThemes30(host,x);
 x=seasonFront976(this.app,x)
 frameArt270(host,shape||x.m.coverShape267)
 const img=coverFile281(this.app,x);
 const cat=mediaCategory213(x.m)||'Outros';
 const artShape=host.dataset.artShape270
 const fallback=()=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(placeholder271(cat,artShape,mediaIcons[cat]?.[1]||'#d6cebe'));
 const e=panelImage(host,{cls:'artImage270'});e.alt=title(x);e.loading='lazy';vivid155(e)
 if(product570(x.m.format)){if(img)art572(host,e,this.app.vault,img);else e.style.setProperty('object-fit','contain','important')}
 if(img){
 e.onerror=()=>{e.onerror=null;e.src=fallback()};e.src=this.app.vault.getResourcePath(img)
 }else e.src=fallback()
 };
const stack164=(pile,vs)=>{
 const products=pile.firstElementChild?.classList.contains('product572')||vs.length&&vs.every(x=>product570(x.m.format))
 if(products)pile.classList.add('productStack574')
 pile.classList.add('stack162')
 const shape=artShape270(pile.querySelector('.artFrame270')?.dataset.artShape270);pile.dataset.artShape270=shape
 const back=vs.slice(1)
 for(const volume of back.slice(0,products?2:3)){
 const layer=pile.createDiv({cls:'ph-art'})
 layer.setAttribute('aria-hidden','true')
 cover(layer,volume,shape)
 if(products&&pile.firstElementChild.classList.contains('product572')&&!layer.classList.contains('product572'))layer.hidden=true
 }
 }
const posters1517=(results,inCollection=false,anime=false)=>{
 if(!hasPanelStyle1030(results.ownerDocument,'posters1517'))
 results.createEl('style',{text:`
 .ph-home .ph-grid button.ph-card.poster158{padding:6px 6px 9px;gap:0;background:linear-gradient(to top,color-mix(in srgb,var(--decorHue351,var(--hue)) 13%,transparent),transparent 34%),#121112;
 border-color:color-mix(in srgb,var(--decorHue351,var(--hue)) 18%,#191819);box-shadow:0 4px 12px -5px #0008;
 border-radius:7px;align-items:stretch;text-align:left}
 .ph-home .poster158 .ph-art{width:100%;flex:none;margin:0;box-shadow:0 3px 8px #0003}
 .ph-home .poster158 .copy158{padding:8px 3px 10px;display:grid;gap:3px}
 .ph-home .poster158 .copy158 strong,.ph-home .poster158 .copy158 .by158{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal;overflow:hidden;overflow-wrap:anywhere;font-size:12.5px;line-height:16px;text-align:center;text-wrap:balance}
 .ph-home .poster158 .copy158 .by158{color:#83bbae;font-size:11px;line-height:14px;font-weight:400}
 .ph-home .poster158 .copy158.anime21{padding:5px 1px 4px;gap:1px}
 .ph-home .poster158 .copy158.anime21 strong{-webkit-line-clamp:3;font-size:12px;line-height:13.5px}
 .ph-home .poster158 .foot158{margin:auto 3px 0;padding:0;font-size:11px;line-height:15px}
 .ph-home .poster158 .line158{display:flex;justify-content:space-between;align-items:center;gap:2px 4px;flex-wrap:wrap}
 .ph-home .poster158 .pct158{color:var(--text-muted);font-variant-numeric:tabular-nums;font-size:10.5px}
 .ph-home .poster158 .pct158.platinum920{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
 .ph-home .poster158 .pct158.platinum920 svg{display:block;width:11px;height:11px;stroke-width:1.7;color:inherit}
 .ph-home .ph-grid button.poster158.single572 .lift1512:not(.stack162):has(>.artFrame270[data-art-shape270="square"]){aspect-ratio:1}
 .ph-home .ph-grid button.poster158.single572 .lift1512:not(.stack162):has(>.artFrame270[data-art-shape270="square"])>.ph-stars{top:-6px}
 .ph-home .ph-grid button.poster158.single572 .copy158{padding:8px 3px 7px;align-content:start}
 .ph-home .ph-grid button.poster158.single572 .copy158 strong{font-size:12px;line-height:15px;-webkit-line-clamp:3}
 .ph-home .ph-grid button.poster158.single572>.lift1512{width:92%;margin:5px auto 0}

 .ph-home .poster158 .track158{height:3px;border-radius:3px;background:#ffffff31;margin:0 0 6px}
 .ph-home .poster158 .track158 div{height:100%;border-radius:inherit}
 .ph-home .poster158 .track158:empty{height:1px;margin:1px 0 7px;background:#ffffff32}
 .ph-home .poster158 .line158 .p7-state:only-child{margin-inline:auto}
 .ph-home .ph-grid button.ph-card.poster158{overflow:visible;isolation:isolate}
 .ph-home .ph-grid button.poster158 .copy158{position:relative}
 .ph-home .ph-grid button.poster158 .ph-art{position:relative;box-shadow:0 2px 3px #0008,0 6px 9px -3px #000c,0 1px 0 #ffffff38}
 .ph-home .deck701.productStack574>.ph-art{box-shadow:none!important;background:transparent!important;border-radius:0!important;filter:none!important}
 .ph-home .deck701>.ph-art::after{content:none!important}
 .ph-home .deck701>.ph-art{outline:none!important;border:0!important;box-shadow:0 2px 5px #0006!important}
 .ph-home .ph-grid button.poster158 .ph-art::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 0 1px 0 #ffffff38,inset 1px 0 0 #ffffff24,inset -1px -1px 0 #0003}
 .ph-home .ph-grid button.ph-card.poster158:is(:hover,:focus-visible){z-index:2;background-color:#161516!important;border-color:color-mix(in srgb,var(--hue) 60%,#191819)!important;box-shadow:0 4px 15px -5px color-mix(in srgb,var(--hue) 27%,transparent)}
 .ph-home .ph-grid button.poster158:is(:hover,:focus-visible) .ph-art{box-shadow:0 3px 5px #0009,0 12px 15px -5px #000d,0 1px 0 #ffffff45}
 @supports not (color:color-mix(in srgb,red 20%,blue)){
 .ph-home .ph-grid button.ph-card.poster158{background:#121112;border-color:#292828}
 .ph-home .ph-grid button.ph-card.poster158:hover{border-color:#464543!important}
 }
 .ph-home .ph-grid:has(.poster158){row-gap:24px}
 .ph-home .ph-grid .poster158 .lift1512{position:relative;width:100%;flex:none;overflow:visible}
 .ph-home .poster158 .lift1512>.ph-stars{position:absolute;top:-6px;left:50%;transform:translate(-50%,-50%);z-index:1;flex-wrap:nowrap;width:max-content;pointer-events:none;background:none;border:none;padding:0;filter:drop-shadow(0 1px 1px #0008)}
 .ph-home .poster158 .lift1512>.ph-stars span{font-size:13px}
 @keyframes sway1512{from{rotate:1.35deg}to{rotate:-1.35deg}}
 @media (prefers-reduced-motion:no-preference) and (any-pointer:fine){
 .ph-home .ph-grid button.poster158 .ph-art{transition:box-shadow 300ms ease!important}
 .ph-home .ph-grid button.poster158 .lift1512{transition:transform 300ms cubic-bezier(.22,.68,.26,1),rotate 280ms ease!important;transform-origin:center;rotate:0deg}
 .ph-home .ph-grid button.poster158:is(:hover,:focus-visible) .lift1512{transform:translateY(-3%) scale(1.075)}
 .ph-home .ph-grid button.poster158:hover .lift1512{animation:sway1512 680ms ease-in-out -340ms infinite alternate}
 }
 `})
 if(typeof adoptLastStyle1030==='function')adoptLastStyle1030(this,results.ownerDocument,'posters1517',results)
 const poster158=(host,x,target=x)=>{
 const m=x.m,card=scrollKey24(corner161(host,target).createEl('button',{cls:'ph-card poster158'}),'poster',target.f.path)
 card.style.setProperty('--hue',(mediaTone213(m)||kinds.work)[1])
 card.onclick=()=>open(x)
 if(target===x)amazon634(card.parentElement,m,true,this,x.f)
 const lift=card.createDiv({cls:'lift1512'}),art=lift.createDiv({cls:'ph-art'})
 if(product570(m.format)&&target===x)card.addClass('single572')
 cover(art,x,product570(m.format)&&target===x&&inCollection&&!m.coverShape267?'square':undefined)
 if(target===x&&rating170(m.rating))stars(lift,m.rating)
 gray160(card,x)
 const copy=card.createDiv({cls:'copy158'})
 if(anime)copy.addClass('anime21')
 copy.createEl('strong',{text:posterTitle21(title(x))})
 if(target===x&&!(product570(m.format)&&inCollection&&maker570(m)===maker570(lookup(m.collection)?.m||{}))){
 const update=creditLine1030(copy.createDiv({cls:'by158'}),creditNames1030(m.creator,display674))
 card.creditFront1030=item=>update(creditNames1030(item?.m.creator,display674))
 }
 if(product570(m.format)&&target===x)return card
 const foot=card.createDiv({cls:'foot158'}),track=foot.createDiv({cls:'track158'}),line=foot.createDiv({cls:'line158'})
 flag(line,m)
 if(product570(m.format))return card
 const ss320=series(m.format)?seasonStats174(m):null,pr=ss320?{...ss320,t:ss320.availableT||null}:progress(m),active=[states[0],states[3]].includes(normalize(m.status))&&(game(m.format)?pr!=null:pr?.n>0)
 const done=normalize(m.status)===states[1],isGame=game(m.format)
 const partial=isGame&&done&&pr?.n<100
 const color=tone(partial?states[0]:normalize(m.status))
 if((done||active)&&pr?.t>0){
 const ratio=isGame?pr.n:done?100:Math.min(100,100*pr.n/pr.t)
 const pct=isGame?ratio:Math.round(ratio)
 const value=line.createEl('span',{cls:'pct158'})
 value.style.color=color
 if(isGame&&m.platinum){
 value.addClass('platinum920')
 value.title='Platina · '+pct+'%'
 const trophy=value.createEl('span')
 trophy.setAttribute('aria-hidden','true')
 setIcon(trophy,'trophy')
 }
 value.append(pct+'%')
 const fill=track.createDiv()
 fill.style.backgroundColor=color
 fill.style.width=ratio+'%'
 }else if(active)line.createEl('span',{cls:'pct158',text:mark(pr.n,null,pr.u,pr.season)}).style.color=color

 return card
 }
 return poster158
 }
 const fits24=new Set()
 const clearFits24=()=>{for(const ro of fits24)ro.disconnect();fits24.clear()}
 p.md.register?.(clearFits24)
const diaryText15=(card,dest,source,path,owner,token=path)=>{
 const {text,long,brief}=preview1(source)
 let expanded=!!p.reading?.has(token),observer
 const draw=async(restore=false)=>{
 const scrollTicket=deferScroll24(p)
 try{
 observer?.disconnect();fits24.delete(observer)
 dest.classList.toggle('full655',expanded)
 const value=expanded?text:brief
 dest.empty()
 const inner=dest.createDiv()
 try{await MarkdownRenderer.render(this.app,value,inner,path,owner)}catch{inner.setText(value)}
 if(!inner.textContent?.trim()&&value&&!inner.childElementCount)inner.setText(value)
 const covered=!!card.querySelector('.art611')
 if(inner.parentElement!==dest||!dest.isConnected||(!covered&&!long))return
 let tail=inner
 const journal=!!card.closest('.journal611')
 if(!journal){
 while(tail.lastChild?.matches?.('div,blockquote,ol,ul,li,p'))tail=tail.lastChild
 if(!covered||expanded||long)tail.append('\u00a0')
 }
 const toggle=tail.createEl('span',{cls:'read654',text:expanded?'Ler menos':'Ler mais'})
 toggle.tabIndex=0
 toggle.setAttribute('role','button')
 toggle.setAttribute('aria-expanded',String(expanded))
 toggle.onclick=ev=>{
 ev.stopPropagation()
 expanded=!expanded
 p.reading??=new Set()
 if(expanded)p.reading.add(token);else p.reading.delete(token)
 if(!p.hold24){const sc=scrollHost24(root),point=scrollPoint24(root,sc,card);if(sc&&point){const ticket=openScroll24(p,sc,point,root.offsetHeight);ticket.ready=true}}
 return draw(ev.detail===0)
 }
 toggle.onkeydown=ev=>{
 if(ev.key!=='Enter'&&ev.key!==' ')return
 ev.preventDefault();ev.stopPropagation()
 if(!ev.repeat)toggle.click()
 }
 if(covered&&!expanded){
 const plain=inner.textContent.slice(0,-toggle.textContent.length).trimEnd().replace(/…$/,'')
 toggle.remove()
 const compact=dest.createDiv()
 const needle=folded(p.dq9).split(/\s+/).find(w=>w&&!folded(plain).includes(w)&&folded(text).includes(w))
 const start=needle?Math.max(0,folded(text).indexOf(needle)-32):0
 const excerpt=needle?'…'+text.slice(start,start+360):plain
 const snippet=compact.createEl('span')
 const fit=()=>{
 if(!dest.isConnected){observer?.disconnect();return}
 inner.hidden=false;compact.hidden=true
 if(long)tail.append(toggle)
 if(!needle&&dest.scrollHeight<=dest.clientHeight){
 if(!long)toggle.remove()

 return
 }

 compact.append(toggle);inner.hidden=true;compact.hidden=false
 const chars=Array.from(excerpt)
 const show=n=>snippet.textContent=chars.slice(0,n).join('').trimEnd()+'…\u00a0'
 let lo=0,hi=chars.length
 while(lo<hi){
 const mid=Math.ceil((lo+hi)/2);show(mid)
 if(dest.scrollHeight<=dest.clientHeight)lo=mid
 else hi=mid-1
 }
 const prefix=chars.slice(0,lo).join('')
 show(chars[lo]&&/\S/.test(chars[lo])?Array.from(prefix.replace(/\s+\S{1,40}$/u,'')).length:lo)
 }
 if(typeof ResizeObserver!=='undefined'){
 let width=-1,height=-1
 const ro=observer=new ResizeObserver(([entry])=>{
 if(observer!==ro||inner.parentElement!==dest||!dest.isConnected){ro.disconnect();return}
 const r=entry.contentRect
 if(!r.width||!r.height||width===r.width&&height===r.height)return
 width=r.width;height=r.height;fit()
 })
 ro.observe(dest)
 fits24.add(ro)
 }else fit()
 }
 if(restore)toggle.focus({preventScroll:true})
 if(expanded||covered)return
 const words=folded(p.dq9).split(/\s+/).filter(Boolean),needle=words.find(k=>!folded(brief).includes(k)&&folded(text).includes(k))
 if(needle){const i=folded(text).indexOf(needle);dest.createEl('small',{text:'…'+text.slice(Math.max(0,i-42),i+70)+'…',cls:'v-match'})}
 }finally{finishLocalScroll24(p,scrollTicket)}
 }
 return draw()
};
const noteCard=(host,n,f,diary=false,events520=null)=>{
 const card=scrollKey24(host.createDiv({cls:'ph-event ph-note-card'}),'note',n.f.path),top=card.createDiv({cls:'ph-eventhead'});
 const [ico,tint,kind]=kinds[n.m.type];card.style.setProperty('--ph-ink',tint);icon(top,ico,tint);const heading=top.createEl('button',{cls:'ph-note-link',text:title(n)});heading.onclick=()=>open(n);heading.style.setProperty('--tone',tint);

const meta11=top.createDiv({cls:'p11-meta'});meta11.createEl('span',{text:diary?[kind,n.m.noteTime].filter(Boolean).join(' · '):kind+' · '+stamp(n.m.date)});
 if(diary&&f){const linked=lookup(f.path);if(linked){const b=meta11.createEl('button',{text:title(linked)});b.style.setProperty('--note-tone',tint);b.onclick=()=>open(linked)}}
if(diary)corner161(card,n)
if(n.m.eventId&&events520)events520.then(index=>{const rec=index.get(n.m.eventId);if(rec&&top.isConnected)top.createEl('span',{text:epMark530(rec.data)||refLabel(rec)})}).catch(()=>{});
 action(card,'pencil','Editar Anotação',()=>new Entry(this,n.m.type,n.f).open());
 if(!diary)action(card,'arrow-up-right','Abrir em Aba',()=>open(n));

 const dest=card.createDiv({cls:'ph-comment'});
const owner=p.md,scrollTicket=deferScroll24(p);cached(n.f).then(async src=>{
 if(p.md!==owner)return;
 const text=splitDoc(src).body;
 if(diary||preview1(text).long)return diaryText15(card,dest,text,n.f.path,owner);
 try{await MarkdownRenderer.render(this.app,text,dest,n.f.path,owner)}catch{dest.setText(text)}
 if(!dest.textContent?.trim()&&text.trim())dest.setText(text)
 }).catch(()=>dest.setText('Abra a nota para ler.')).finally(()=>finishLocalScroll24(p,scrollTicket));
};
 let studios543
 const inactive543=a=>deceased35(a.m,!!a.m?.organization&&(studios543??=gameCredits543(scope240.source,idx177)).has(a.f?.path))
 // A composição é inferida pelas obras da própria autoria e só nos grupos vinculados.
 const linkedGroups1032=books=>[...new Set(books.flatMap(w=>paths222(w.m)))].map(lookup).filter(g=>g?.m.type==='collection')
 const avatar160=(grid,a,fn)=>{
 const card=scrollKey24(corner161(grid,authorFile(a)).createEl('button',{cls:'ph-card poster158'}),'author',authorId(a))
 if(inactive543(a))card.classList.add('wish160','deceasedAuthor350')
 card.onclick=fn;card.style.setProperty('--hue',G);const tags1032=new Set(a.books.flatMap(x=>themeTags30(x.m))),authorThemes902=themeNames30.filter(t=>tags1032.has(t));if(authorThemes902.length){card.setAttribute('data-theme-tip443',authorThemes902.join(' · '));card.setAttribute('data-theme-tip-kind902','themes')}
 const lift=card.createDiv({cls:'lift1512'});face160(lift.createDiv({cls:'ph-art'}),a)
 const rating340=authorAverage340(a.books,linkedGroups1032(a.books));if(rating340){hearts160(lift,rating340.value);lift.lastElementChild.setAttribute('aria-label',rating340.label)}
 const copy=card.createDiv({cls:'copy158'})
 copy.createEl('strong',{text:a.name})
 copy.createDiv({cls:'by158',text:a.m?.country||''})
 const foot=card.createDiv({cls:'foot158'}),n=a.books.length,done=a.books.filter(x=>x.m.status===states[1]).length
 if(n&&a.books.every(w=>!cultural570(w))){stockFoot572(foot,a.books);return}
 const track=foot.createDiv({cls:'track158'})
 if(done)track.createDiv().style.cssText='background:#71bba8;width:'+done/n*100+'%'
 foot.createDiv({cls:'line158',text:n&&a.books.every(w=>!cultural570(w))?a.books.filter(w=>w.m.owned).length+' / '+n+' no acervo':n+(n===1?' obra':' obras')+' · '+done+' concluída'+(done===1?'':'s')})
}
const dock618=tools=>{
 p.tools=tools
 tools.addClass('p7-tools');
 const hdr=p.view?.containerEl?.querySelector('.view-header');
 const mid=hdr?.querySelector('.view-header-title-container');
 if(mid&&p.view.containerEl.clientWidth>=525&&hdr.clientWidth>0&&mid.parentElement===hdr){
 hdr.insertBefore(tools,mid);tools.addClass('ph-home');tools.addClass('p7-docked')
 }
}
 const field=(host,key,text,color,fn,ic)=>{
 const zone=host.createEl(fn?'button':'div',{cls:'p7-field'});
 if(fn)zone.onclick=fn;
 zone.createEl('small',{text:key});
 const val=zone.createEl('span',{cls:'p7-value'});val.style.color=color;zone.style.setProperty('--ph-ink',color);
 if(ic)icon(val,ic,color);if(text)val.createEl('span',{text});return val
 };
const cards207=(results,grid,index)=>{
 const poster=posters1517(results)
 return item=>{
 const entry=index?.get(item.f.path)
 if(!entry){
  const card=poster(grid,item)
  if(item.stack700?.length>1)deck700(this,card,card.querySelector('.lift1512'),item,item.stack700,true,cover,filterAbort313.signal,undefined,editionTitle706(card,w=>posterTitle21(title(w))),card.creditFront1030)
  else if(item.m.showSeasonCovers976)seasonDeck976(this,card,item,cover,filterAbort313.signal)
  return card
 }
 const {group,vs}=entry
 const info=entry.info209||collection209(group.m,vs)
 const {status,shade,ratio}=info
 const card=poster(grid,vs[0],group)
 card.addClass('groupCard209')
 applyShade206(card,shade)
 card.onclick=()=>open(lookup(group.f.path)||group)
 const art=card.querySelector('.ph-art')
 const fullGroup=entry.partial612?group:lookup(group.f.path)||group,full=entry.partial612?vs:panelMembers1032(group.f.path)
 const front=collectionFront1026(this.app,fullGroup,full.length?full:vs,vs[0])
 art.empty();cover(art,front)
 const stackMembers=full.length?full:vs
 const copy=card.querySelector('.copy158')
 const by=copy.createDiv({cls:'by158 meta209'})
 const initialNames=collectionCredit1030(fullGroup,stackMembers,front,display674).authors
 by.hidden=!initialNames.length
 const update=creditLine1030(by.createEl('span',{cls:'names210'}),initialNames)
 let showing=front
 const setCredit=item=>{
  if(item===showing)return
  showing=item
  const names=collectionCredit1030(fullGroup,stackMembers,item,display674).authors
  by.hidden=!names.length;update(names)
 }
 if(stackMembers.length>1){
  const onFront=collectionTitle707(card,lookup(group.f.path)||group,stackMembers,title)
  deck700(this,card,art.parentElement,front,stackMembers,false,cover,filterAbort313.signal,stack164,onFront,setCredit)
 }
 const avg=collectionStars211(art.parentElement,vs)
 card.querySelector('strong').setText(title(group))
 const credit=initialNames.join(' · ')
 const foot=card.querySelector('.foot158')
 foot.empty()
 if(vs.length&&vs.every(x=>!cultural570(x))){
  const count=stockFoot572(foot,vs)
  card.style.setProperty('--hue',(mediaTone213(group.m)||kinds.work)[1])
  quiet657(card,[title(group),credit,count,avg?.label].filter(Boolean).join(' · '));return
 }
 const track=foot.createDiv({cls:'track158'})
 if(info.barTotal===0)track.style.visibility='hidden'
 if(ratio>0&&info.barTotal!==0){
  const fill=track.createDiv()
  fill.style.backgroundColor=tone(status);fill.style.width=100*ratio+'%'
 }
 const count=foot.createDiv({cls:'line158'})
 const percent=ratio>0?collectionPercent210(ratio):''
 if(status===states[2])flag(count,{status})
 else{
  const state=count.createEl('span',{cls:'p7-state',text:present(status)})
  state.style.setProperty('--tone',tone(status))
  if(percent)count.createEl('span',{cls:'pct158',text:percent}).style.color=tone(status)
 }
 quiet657(card,[title(group),'Coleção',credit,status,percent,avg?.label].filter(Boolean).join(' · '))
 }
}
const authorView160=(a,native)=>{
 const tools=bar()
 dock618(tools)
 action(tools,native?'home':'arrow-left',native?'Início':'Voltar',()=>{if(native)this.openNative(vault160.getAbstractFileByPath('Phantasmagoria.md'));else{delete p.person160;redraw()}})
 star(tools,authorFile(a),false)
 partnerBadge240(tools,mark240(authorFile(a)))
 tools.createEl('span',{cls:'p7-label',text:'Autor'})
 action(tools,'plus','Nova Obra',()=>intake150(this,false,null,null,'',false,false,'',a.name))
 const hero=root.createDiv({cls:'bio160'}),info=hero.createDiv(),m=a.m||{}
 const portrait35=info.createDiv({cls:'ph-art detailArt9510'})
 face160(portrait35,a)
 const side=hero.createDiv()
 const caption=side.createDiv({cls:'p7-caption'}),edit=()=>editAuthor160(a)
 caption.style.setProperty('--tone',G);icon(caption,m.organization?'building-2':'user',G)
 caption.createEl('span',{cls:'p7-title'}).createEl('span',{text:a.name})
 edit630(action(caption,'sliders-horizontal','Editar Autor',edit),G)
 const detail=[m.country,m.organization&&m.born?'Fundação em '+stamp(m.born):stamp(m.born),m.organization&&m.died?'Encerramento em '+stamp(m.died):stamp(m.died)].filter(Boolean).join(' · ')
 if(detail)side.createDiv({text:detail}).style.cssText='margin:5px 0 9px;color:var(--text-muted);font-size:12px'
 const stats=side.createDiv({cls:'p7-fields metrics624'})
 const physical25=a.books.filter(x=>collect(x.m.format))
 if(physical25.length===a.books.length&&physical25.length)field(stats,'Acervo',String(physical25.filter(x=>x.m.owned).length),P,null,'bookmark')
 else field(stats,'Obras',String(a.books.length),P,null,'library')
 if(a.books.some(cultural570))field(stats,'Concluídas',String(a.books.filter(x=>x.m.status===states[1]).length),G,null,'check-circle')
 const rating340=authorAverage340(a.books,groups),hearts=field(stats,'Avaliação Média',rating340?'':'—','#ff747c',null)
 if(rating340){hearts160(hearts,rating340.value);hearts.lastElementChild.setAttribute('aria-label',rating340.label)}
 if(m.summary)side.createEl('p',{text:m.summary})
 else previewBio250(side,a.name,m)
 section3(root,'Obras')
 const books207=authorGroups558(works,lookup,a.books),grid=root.createDiv({cls:'ph-grid'})
 const render207=cards207(root,grid,books207)
 const seen=new Set()
 const target162=w=>books207.get(w.m.collection)?.group||w
 for(const book of expand22(a.books,lookup,true).sort((a,b)=>favOrder162(target162(a),target162(b)))){
  const item=target162(book)
  if(seen.has(item))continue
  seen.add(item)
  render207(item)
 }
 if(!a.books.length)root.createEl('p',{text:'Preencha o campo de autoria na ficha de uma obra.'})
}
const nativeAuthor=records160.find(r=>r.f.path===p.path)
const selected=nativeAuthor?people.get(idx177.key(nativeAuthor.m.title)):people.get(idx177.key(p.person160))
if(selected){authorView160(nativeAuthor&&nativeAuthor.f!==selected.f?{...nativeAuthor,name:nativeAuthor.m.title,books:selected.books}:selected,!!nativeAuthor);return}
if(!current&&tab==='Tags'){manageTags810(root,this,p,works,groups,open,redraw);return}
if(!current&&tab==='Autores'){
 const chosen=section203('Autores',p.authorShelf1712)
 mediaStrip252(chosen,'Autores por Formato','Todos os Autores',name=>{
  if(changeMedia346(this,p,works,groups,name))redraw()
 })
 const tools=bar(),q=search9(tools,'Buscar Autor ou Obra',p.authorQ160||'');tools.addClass('authorTools330')
 const sort=choose9(tools,'Ordenar Autores',authorSort447,p.order160||authorSort447[0],v=>{p.order160=v;paint()})
 themeButton30(tools);toggle160(tools,'favAuthors160')
 clear175(tools)

 const out=root.createDiv()
 posters1517(root)
 const visible=chosen==='Todas'?[...people.values()]:[...people.values()].map(a=>({...a,books:a.books.filter(x=>mediaMatches346(x.m,chosen))})).filter(a=>a.books.length)
 const paint=()=>localScroll24(root,()=>{
 out.empty()
 const found=visible.filter(a=>(!p.favAuthors160||favorite(authorFile(a)))&&a.books.some(w=>matches30(w,q.value)&&matchesText(queryThemes30(q.value).text,a.name,a.m?.country,title(w),w.m.creator)))
 const ratedRanks=sort.value==='Melhor Avaliação'?new Map(found.map(a=>[a,authorRatingRank462(a.books,linkedGroups1032(a.books))])):null
 found.sort((a,b)=>(sort.value===first162&&favOrder162(authorFile(a),authorFile(b)))||(sort.value==='Mais Obras'?b.books.length-a.books.length:ratedRanks?compareAuthorRating462(ratedRanks.get(a),ratedRanks.get(b)):0)||a.name.localeCompare(b.name,'pt-BR'))
 const grid=out.createDiv({cls:'ph-grid'})
 const append24=start=>{for(const a of found.slice(start,p.limit))avatar160(grid,a,()=>profile(authorId(a)))}
 append24(0)
 if(!found.length)out.createEl('p',{text:'Nenhum autor encontrado.'})
 if(found.length>p.limit){
 const more=more254(out,()=>{
 const start=p.limit;p.limit+=60;append24(start)
 if(p.limit>=found.length)more.remove()
 })
 }
 })
 q.oninput=()=>{p.authorQ160=q.value;p.limit=this.size;paint()};paint()
 return
}


 if(current){

 const x=current,m=x.m,f=x.f,sharedFile700=set700?.root.f||f,tools=p.tools=bar();
 dock618(tools)
 const [sym,col,label]=kinds[m.type],edit=()=>new Entry(this,m.type,f).open();
 action(tools,'home','Início',()=>this.openNative(this.app.vault.getAbstractFileByPath('Phantasmagoria.md')));
 if(['work','collection'].includes(m.type))star(tools,x,false)
 partnerLink240(this,scope240,x,tools,p)
 const caption=host=>{
 const row=host.createDiv({cls:'p7-caption'});const [ic,c]=m.type==="collection"?emblem10(x):mediaTone213(m)||[sym,col];
 row.style.setProperty('--tone',c);icon(row,ic,c);
 row.createEl('span',{cls:'p7-title'}).createEl('span',{text:title(x)})
 edit630(action(row,'sliders-horizontal',m.type==='collection'?'Editar Coleção':'Editar Ficha',edit),c)
 };
 const parent=lookup(m.work||m.collection);
 if(m.type!=='work'){
 tools.createEl('span',{cls:'p7-label',text:m.type==='collection'?label:label+(m.date?' · '+stamp(m.date):'')});
 if(parent)button(tools,title(parent),()=>open(parent));

 const banner=root.createDiv({cls:'p7-banner'})
 if(m.type!=='collection')caption(banner)
 if(m.type==='collection'){
 const volumes=panelMembers1032(f.path)
 const anime215=animeGroup215(m,volumes)
 if(volumes.length){
  action(tools,'list-ordered','Organizar',()=>manage22(this,x,true)).addClass('organize240')
  action(tools,'clipboard-pen','Editar em Lote',()=>personalBatch280(this,x))
  action(tools,'tags','Temas da Coleção',()=>batchThemes30(this,x,volumes,redraw))
 }
 action(tools,'plus','Adicionar à Coleção',()=>{
  const menu=new Modal(this.app);menu.titleEl.setText('Adicionar à Coleção')
  const body=menu.contentEl.createDiv({cls:'ph-tiles ph-two add201 addGroup240'})
  const option=(name,detail,ic,color,fn)=>tile(body,name,detail,ic,color,()=>{menu.close();fn()})
  option('Da Estante','Selecionar obras','library-big',G,()=>manage22(this,x))
  option('Nova Obra','Cadastrar nesta coleção','book-open',P,()=>create('obra',f))
  option('Em Lote','Cadastrar por intervalo','list-plus',L,()=>batchDialog240(x,volumes,plan222))
  menu.open()
 })
 const info209=collection209(m,volumes),chosen=volumes[0],hero=banner.createDiv({cls:'shelf625'})
 if(m.cover||chosen){
 hero.addClass('has625')
 const art=hero.createDiv({cls:'ph-art'})
 if(!dropped209(info209))applyShade206(art,info209.shade)
 cover(art,collectionArt1715(x,volumes,chosen,w=>!!coverFile281(this.app,w)||!!seasonFront976(this.app,w).seasonArt976))

 }
 const panel=hero.createDiv({cls:'panel625'})
 caption(panel)
 const creators=authorsOf(m.creator)
 byline626(panel,creators.length?creators:volumes.flatMap(v=>authorsOf(v.m.creator)),this.app)
 const types22=[...new Set(volumes.map(w=>w.m.format).filter(Boolean).map(present))]
 const print22=volumes22(m,volumes)
 const publishers22=new Set(volumes.map(w=>w.m.publisher).filter(Boolean))
 const detail=[types22.length>1?(types22.length<4?types22.join(' · '):types22.length+' formatos'):types22[0]||present(m.format||''),m.publisher||(publishers22.size===1?[...publishers22][0]:''),stamp(m.release)].filter(Boolean)
 const code668=group666(m,volumes)
 const publication=Object.hasOwn(publicationNames222,m.publication222)?present(publicationNames222[m.publication222]):''
 const countLabel=m.publication222==='ongoing'&&info209.published!=null?info209.published+(info209.published===1?' publicado':' publicados'):info209.total?product570(m.format)?info209.total+(info209.total===1?' item':' itens'):count215(info209.total,!print22):''
 if(detail.length||countLabel||publication){
  const line=panel.createDiv({cls:'p7-by',text:detail.join(' · ')})
  if(countLabel){
   if(detail.length)line.append(' · ')
   const show=line.createEl('button',{cls:'publication261',text:countLabel})
   show.type='button'
   show.onclick=()=>publicationPanel261(this.app,m,volumes)
   show.setAttribute('aria-label',countLabel+' · Ver Publicação e Consumo')
   show.style.cssText='display:inline-block!important;width:auto!important;min-width:0!important;max-width:none!important;white-space:nowrap!important;vertical-align:baseline;min-height:0!important;height:auto!important;padding:0!important;margin:0!important;font:inherit!important;color:inherit!important;background:none!important;box-shadow:none!important;border:none!important;text-decoration:underline dotted;text-underline-offset:3px;cursor:pointer'
  }
  if(publication)line.createEl('span',{text:(line.textContent?' · ':'')+publication}).style.whiteSpace='nowrap'
 }
 collectionLanguages10311(panel,m,volumes,code668)
 themeRow30(panel,x)
 const details=panel.createDiv({cls:'p7-fields metrics624'})
 const {total,owned,status,hasShelf,barDone,barTotal,barUnits}=info209
 const plan222=inventory(m,volumes)
 const physical22=volumes.filter(w=>collect(w.m.format))
 const showShelf222=hasShelf&&(volumes.length||print22&&total>0)
 if(!showShelf222)details.style.setProperty('grid-template-columns','repeat(2,minmax(0,1fr))','important')
 if(showShelf222){
  const capacity=physical22.length===volumes.length?total:physical22.length,have=physical22.filter(w=>w.m.owned).length
  const ink572=product570(m.format)?stockTone572(have,capacity):P,shelf=field(details,'Acervo',have+' / '+capacity,ink572)
  arc(shelf,have,capacity,ink572)
 }
 if(product570(m.format)||volumes.length&&volumes.every(x=>!cultural570(x)))details.style.setProperty('grid-template-columns',showShelf222?'repeat(2,minmax(0,1fr))':'1fr','important');else{
 const reading209=field(details,present(status),barTotal?barDone+' / '+barTotal:total?'—':'0',tone(status))
 reading209.parentElement.addClass('status209')
 progressMarker(reading209,barUnits,barTotal,info209,tone(status))
 }
 const avgHost=field(details,'Avaliação','',Y)
 if(!averageView624(avgHost,volumes)){avgHost.setText('—');avgHost.style.color='var(--text-muted)';quiet657(avgHost,'Sem avaliações')}
 if(m.purchaseBoxes102?.length){
  const list=m.purchaseBoxes102,one=list.length===1,kind=one?boxState1021(list[0]):'many'
  const caption=one?({owned:'Tenho',wish:'Wishlist',none:'Definir'})[kind]:list.length+' boxes'
  const value=field(details,one?'Box':'Boxes',caption,kind==='wish'?R:kind==='owned'?B:P,e=>collectionMenu1021(this,x,e.currentTarget),kind==='wish'?'shopping-bag':kind==='owned'?'bookmark':'package')
  value.parentElement.setAttribute('aria-haspopup','menu')
  details.style.setProperty('grid-template-columns','repeat(var(--box-columns1021,'+details.children.length+'),minmax(0,1fr))','important')
  details.addClass('ph-boxStats1021')
 }
 if(m.summary)show625(panel,m.summary)
 list(heading22(m,volumes),volumes,null,p.limit,posters1517(root,true,!print22));return
 }
 if(parent&&m.eventId)cached(parent.f).then(s=>{
 const rec=history(splitDoc(s).body).find(r=>r.data.id===m.eventId);
 if(rec&&banner.isConnected)banner.createDiv({cls:'p7-by',text:refLabel(rec)})
 }).catch(()=>{});
 root.style.setProperty('--note-color',col);root.addClass('ph-journal');prose(x);return
 }
 tools.addClass('workBar520')
 if(!product570(m.format)){
  const tags=action(tools,'tags','Tags',()=>openTags814(this,sharedFile700,tags))
  tags.setAttribute('aria-haspopup','dialog')
 }
 if(printed700(m)&&!set700&&!m.work700)action(tools,'layers','Edições',()=>select700(this,x,null))
 if(m.work700&&!set700)root.createEl('small',{text:'Vínculo incompleto · confira a sincronização e o Diagnóstico.'})
 tools.createSpan({cls:'workDivider521'}).setAttribute('aria-hidden','true')
 const shortcut521=(key,name,hint,color,fn)=>{
  const b=action(tools,key,hint,fn)
  b.addClass('workShortcut521');b.style.setProperty('--ph-ink',color)
  b.createSpan({cls:'shortcutName521',text:name}).setAttribute('aria-hidden','true')
 }
 shortcut521('feather','Resenha',m.review?.trim()?'Editar Resenha':'Escrever Resenha',Y,()=>new Review(this,sharedFile700).open())
 shortcut521('sticky-note','Anotar','Nova Anotação ou Citação',P,()=>notePicker(f))
 if(!product570(m.format))shortcut521('list-plus','Registrar','Registrar Progresso',G,()=>openProgress200(this,f,m))
 const hero=root.createDiv({cls:'ph-hero workHero520'});hero.style.setProperty('--workTint520',(mediaTone213(m)||[sym,col])[1]);const jacket=hero.createDiv({cls:'p11-jacket'});
 const workArt=jacket.createDiv({cls:'ph-art detailArt9510'}),abandoned=dropped209(m)
 cover(workArt,x)
 const info=hero.createDiv();

 caption(info);
 byline626(info,authorsOf(m.creator))
 if(set700)strip700(this,root,x,set700,p,redraw,action)
const credits=info.createDiv({cls:'p7-by'})
credits.createEl('span',{text:[m.format,m.productCode,m.platform,!parent&&m.volume&&volumes22(m,[])?'Vol. '+m.volume:'',m.publisher].filter(Boolean).join(' · ')})
release123(credits,m)
 {const issn=issn330(m.issn);if(issn){const ids=info.createDiv({cls:'p7-by'});ids.style.cssText='font-size:11px;color:var(--text-muted);margin-top:2px';ids.setText('ISSN '+issn)}}
 languageDetail993(info,m,language222(m,all,'',null,languageGroups668))
 if(!product570(m.format))themeRow30(info,x)
 const statsAnchor963=detailAffinity963(x)?info.createDiv({cls:'workStats963'}):info,meta=statsAnchor963.createDiv({cls:'p7-fields'}),pr=progress(m);
 meta.addClass('ph-stats157')
 if(!hasPanelStyle1030(root.ownerDocument,'stats157'))mountPanelStyle1030(this,root.ownerDocument,'stats157',`
 .ph-home .ph-hero .ph-stats157{display:flex;flex-wrap:nowrap;align-items:stretch;gap:2px;padding-block:5px;container-type:inline-size}
 .ph-home .ph-stats157.p7-fields :is(.p7-field,.p8-rate){min-width:0;flex:1 1 0;margin:0}
 .ph-home .ph-stats157.p7-fields>.p7-field:first-child{flex-grow:1.32}
 .ph-home .ph-stats157.p7-fields>.p7-field:nth-child(2){flex-grow:1.13}
 .ph-home .ph-stats157.durationFields30.p7-fields:not(:has(>:nth-child(4)))>.p7-field{flex-grow:1}
 .ph-home .ph-stats157.durationFields30 .p7-value{white-space:nowrap}
 .ph-home .ph-stats157.durationFields30 .p7-value>span{min-width:0}
 @container(max-width:410px){.ph-home .ph-stats157.durationFields30.p7-fields:has(>:nth-child(5)){display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}}
 .ph-home .ph-stats157.p7-fields .p7-field{padding:3px 1px!important;gap:3px;align-content:start;grid-template-columns:minmax(0,1fr);grid-template-rows:15px auto;font-size:12px;line-height:15px}
 .ph-home .ph-stats157 .p7-value{gap:4px;min-height:17px;line-height:17px;font-variant-numeric:tabular-nums}
 .ph-home .ph-stats157 .p7-value .ph-stars span{line-height:17px}
 .ph-home .ph-stats157 .p8-rate{align-items:stretch}
 .ph-home .ph-stats157 .p7-arc{width:13px;height:13px}
 .ph-home .ph-hero .series622{display:flex;justify-content:center;align-items:center;margin:5px 0 0;min-width:0}
 .ph-home .ph-hero .series622 button.pd-control{
 display:inline-flex!important;align-items:center;justify-content:center;gap:7px;min-width:0!important;width:auto!important;max-width:100%;height:auto!important;min-height:30px!important;max-height:none!important;
 padding:4px 6px!important;border:0!important;box-shadow:none!important;background:transparent!important;
 color:var(--text-muted)!important;font-size:12px!important;font-weight:400!important;line-height:1.4!important;white-space:normal!important;text-align:center}
 .ph-home .ph-hero .series622 button.pd-control:is(:hover,:focus-visible,:active){color:var(--mint,#71bba8)!important}
 .ph-home .ph-hero .series622 .ph-icon,.ph-home .ph-hero .series622 svg{width:15px!important;height:15px!important;flex:none;display:flex;align-items:center}
 .ph-home .ph-hero .series622 button.pd-control>span:last-child{display:flex;align-items:center;min-width:0;gap:5px}
 .ph-home .ph-hero .series622 .seriesName622{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .ph-home .ph-hero .series622 .seriesPosition622{display:inline-block;font-variant-numeric:tabular-nums;color:var(--text-muted);white-space:nowrap}
 .ph-home .ph-hero .series622 .seriesDot240{font-size:9px;opacity:.8;flex:none}
 @container(max-width:365px){
 .ph-home .ph-stats157.p7-fields .p7-field{font-size:11px}
 .ph-home .ph-stats157 .p7-value .ph-stars span{font-size:11px}
 .ph-home .ph-stats157 .p7-value{gap:2px}
 }
 @container(max-width:300px){.ph-home .ph-stats157 .p7-value .ph-icon,.ph-home .ph-stats157 .p7-arc{display:none!important}}
 `)
 if(!product570(m.format))field(meta,'Situação',statusText(m),statusTone921(m));
 else if(pieces570(m))field(meta,'Extensão',pieces570(m),G)
 const progressInk=abandoned?tone(states[4]):G
 if(pr){
 const value=mark(pr.n,pr.t,pr.u,pr.season)
 const val=field(meta,pr.u==='%'?(m.platinum&&!platinumPending920(m)?'Platina':'Progresso'):pr.u,pr.u==='Páginas'?value.replace(/^p\. /,''):value,progressInk)
 progressMarker(val,pr.n,pr.t,m)
 }else if(platinumPending920(m))field(meta,'Progresso','—',G)
 const pageValue704=set700&&m.total&&unit(m.format)==='Páginas'&&!pr?field(meta,'Páginas',String(m.total),progressInk):null
 if(pageValue704&&abandoned)progressMarker(pageValue704,null,m.total,m)
 if(durationField30(meta,m,field,(mediaTone213(m)||kinds.work)[1],this.app))meta.addClass('durationFields30')
 const ratingBox=meta.createDiv({cls:'p8-rate'});
 const multi230=series(m.format),scored230=rating170(m.rating)
 const scoreHost=field(ratingBox,multi230&&scored230?'Média':'Avaliação',scored230?'':'Avaliar',Y,()=>multi230?rateSeasons230(this,f,m):rate625(this,sharedFile700,m,false,null,x.m.title||x.f.basename))
 if(multi230){
  if(scored230)seasonStars230(scoreHost,scored230)
  quiet657(scoreHost.parentElement,'Avaliar temporadas'+(scored230?' · Média '+String(+scored230.toFixed(2)).replace('.',',')+' de 5':''))
 }else if(scored230)stars(scoreHost,m.rating)

 p.pricePage957=wish25(m)
 if(p.pricePage957){
 const commerce960=workCommerce960(this,scope240,editions700,x)
 const val=field(meta,'Acervo','Wishlist',R,e=>menu639(e.currentTarget,this,f,m,commerce960?.flag),'shopping-bag')
 val.parentElement.setAttribute('aria-haspopup','menu')
 quiet657(val.parentElement,'Comprar ou marcar como tenho')
 workPriceStrip960(info,this,x,commerce960,filterAbort313.signal)
 if(commerce960?.expires){
  const path960=p.path
  p.homeTimer291=setTimeout(()=>{if(this.panels.has(p)&&p.path===path960)this.queue24(p)},Math.min(2147483000,Math.max(50,commerce960.expires-Date.now()+50)))
 }
 }else if(collect(m.format))field(meta,'Acervo',m.owned?'Tenho':'Definir',B,edit,m.owned?'bookmark':null)
 if(detailAffinity963(x)){
  const taste=getTaste1030(works,today1030,'default')
  mountPanelStyle1030(this,root.ownerDocument,'affinitySeal963',affinitySealCSS963)
  affinitySeal963(statsAnchor963,this,x,taste.evaluate(x),'affinityDetail963')
 }
 if(m.summary){
 const desc=info.createDiv({cls:'p7-summary'})
 const summaryTicket=deferScroll24(p)
 MarkdownRenderer.render(this.app,m.summary,desc,f.path,p.md).catch(()=>desc.setText(m.summary)).finally(()=>finishLocalScroll24(p,summaryTicket))
 }
 if(parent)collectionLink622(info,m,parent,title(parent),open,icon,works)
 for(const ref of extra22(m)){
  const group=lookup(ref.path)
  if(group?.m.type==='collection')collectionLink622(info,{...m,volume:ref.volume},group,title(group),open,icon,works)
 }








 if(series(m.format))panel174(root,this,f,m,cached,scoreHost.parentElement)
 const pageKey=JSON.stringify([sharedFile700.path,!!scope240.include,m.partner240])
 if(p.work520?.key!==pageKey)p.work520={key:pageKey,history:5,notes:3}
 const state520=p.work520
 const head520=(name,key,hint,fn,tint)=>{
  const h=section3(root,name)
  h.addClass('section520')
  if(product570(m.format)&&key==='list-plus')return h
  const b=action(h,key,hint,fn)
  b.title=hint;b.style.setProperty('--ph-ink',tint);return h
 }
 if(m.review?.trim()){
 head520('Resenha','feather','Editar Resenha',()=>new Review(this,sharedFile700).open(),Y)
 const sheet=root.createDiv({cls:'reader17'})
 const by=sheet.createDiv({cls:'by17'})

 if(m.reviewTitle)by.createEl('strong',{cls:'reviewTitle1042',text:m.reviewTitle})
 if(!m.reviewTitle&&!m.reviewDay&&!rating170(m.rating))by.hidden=true
 if(m.reviewDay)by.createEl('span',{text:stamp(m.reviewDay)})
 if(rating170(m.rating))stars(by.createEl('span'),m.rating)
 corner161(sheet,x,true)
 const prose=sheet.createDiv({cls:'ph-prose p8-review'})
 const scrollTicket=deferScroll24(p)
 MarkdownRenderer.render(this.app,m.review,prose,f.path,p.md).catch(()=>prose.setText(m.review)).finally(()=>finishLocalScroll24(p,scrollTicket))
 reveal(sheet,'review')
 }else if(p.seek==='review')delete p.seek
 const matches=notes.filter(n=>n.m.work===f.path||set700&&library700.by.get(n.m.work)===set700),linked=new Map()
 for(const n of matches)if(n.m.eventId){
  if(!linked.has(n.m.eventId))linked.set(n.m.eventId,[])
  linked.get(n.m.eventId).push(n)
 }
 const more520=(host,key,count,step,name,append)=>{
  if(state520[key]>=count)return
  const more=more254(host,async()=>{
   if(more.disabled)return
   more.disabled=true
   const first=state520[key],end=Math.min(count,first+step)
   try{
    await append(first,end)
    state520[key]=end
    if(end===count)more.remove()
    else host.appendChild(more)
   }catch(e){new Notice('Não foi possível exibir mais registros. Reabra a ficha.')}
   finally{more.disabled=false}
  })
  quiet657(more,'Ver mais · '+name)
 }
 const holder=root.createDiv({cls:'ph-events workHistory520'}),scrollTicket=deferScroll24(p),owner=p.md;
 holder.style.setProperty('display','none','important')
 const showHistory521=()=>{
  holder.before(head520('Histórico','list-plus','Registrar Progresso',()=>openProgress200(this,f,m),G))
  holder.style.removeProperty('display')
 }
 const events520=cached(sharedFile700).then(src=>history(splitDoc(src).body,true))
 const index520=events520.then(rows=>new Map(rows.filter(r=>r.data.id&&!ratingEvent450(r)).map(r=>[r.data.id,r]))).catch(()=>new Map())
 events520.then(async rows=>{
 if(!holder.isConnected||p.md!==owner)return
 if(pageValue704){
  const n=displayPages704(m,rows)
  if(n!=null){
   pageValue704.empty();pageValue704.createEl('span',{text:n+' / '+m.total});progressMarker(pageValue704,n,m.total,m)
  }
 }
 if(!rows.length&&!m.started&&!m.finished){delete p.seek;holder.remove();return}
 showHistory521()
 const records=rows.sort((a,b)=>Number(!!b.data.pin)-Number(!!a.data.pin)||order(a,b));
 if(m.started||m.finished)holder.createDiv({cls:'p7-by',text:[m.started&&'Início · '+stamp(m.started),m.finished&&'Conclusão · '+stamp(m.finished)].filter(Boolean).join('   •   ')})
 if(!records.length){delete p.seek;return}
 const target=p.seek==null?-1:records.findIndex(rec=>(rec.data.id||rec.index)===p.seek)
 if(target<0)delete p.seek
 state520.history=Math.max(state520.history,target+1)
 const append=async(first,end)=>{
 for(const rec of records.slice(first,end)){
 const card=scrollKey24(holder.createDiv({cls:'ph-event'}),'history',f.path,rec.data.id||rec.index),header=card.createDiv({cls:'p13-header'}),row=header.createDiv({cls:'ph-eventhead'});card.addClass('p9-log');card.addClass('p13-log');
 icon(row,ratingEvent450(rec)?'star':rec.repeat?'rotate-ccw':'calendar',ratingEvent450(rec)?Y:B);row.createEl('span',{text:stamp(rec.date)+(rec.data.time?' · '+rec.data.time:'')});;reveal(card,rec.data.id||rec.index);
if(rec.data.pin)icon(row,'pin',Y);
 if(ratingEvent450(rec)){
  card.addClass('ratingLog451')
  row.createEl('strong',{cls:'ratingEventLabel451',text:ratingEventLabel451(rec.data)})
  if(rec.data.season)row.createEl('span',{cls:'ratingSeason451',text:rec.data.episode530?episodeLabel530(rec.data.season,rec.data.episode530):'Temporada '+rec.data.season})
  ratingHistory451(row,rec.data)
 }else{const label=row.createEl('strong',{text:(rec.repeat?'Revisita · ':'')+eventLabel921({format:m.format},rec)});if(platinumEvent921(rec)||dropped209(rec))label.style.color=eventTone921(rec)}

 if(rec.data.n!=null){
  progressMarker(row,rec.data.n,rec.data.total,rec)
  const count=row.createEl('span',{text:epMark530(rec.data)})
  if(dropped209(rec))count.style.color=eventTone921(rec)
 }

 action(header,'pencil',ratingEvent450(rec)?'Editar Avaliação':'Editar Registro',()=>ratingEvent450(rec)?editRatingEvent450(this,sharedFile700,rec):new Entry(this,'log',sharedFile700,null,rec).open());
 if(rec.data.heading&&(rec.data.episode530||!autoEp530(rec.data)))card.createDiv({cls:'p13-heading',text:rec.data.heading});
 if(rec.text&&(!ratingEvent450(rec)||rec.text.trim()!==ratingText450(rec.data))){
 const text=card.createDiv({cls:'ph-comment'});
 if(preview1(rec.text).long)await diaryText15(card,text,rec.text,f.path,owner,f.path+'#'+(rec.data.id||rec.index))
 else try{await MarkdownRenderer.render(this.app,rec.text,text,f.path,p.md)}catch{text.setText(rec.text)}
 }
 if(rec.data.id)for(const n of linked.get(rec.data.id)||[])button(card,title(n),()=>open(n))
 }
 }
 await append(0,state520.history)
 more520(holder,'history',records.length,10,'Histórico',append)
 }).catch(()=>{
  if(p.md!==owner||!holder.isConnected)return
  if(holder.style.getPropertyValue('display')==='none')showHistory521()
  holder.setText('Não foi possível carregar o histórico.')
 }).finally(()=>finishLocalScroll24(p,scrollTicket))
 if(!matches.length)return
 head520('Anotações','sticky-note','Nova Anotação ou Citação',()=>notePicker(f),P)
 const book=root.createDiv({cls:'workNotes520'})
 const appendNotes=(first,end)=>{for(const n of matches.slice(first,end))noteCard(book,n,f,false,index520)}

 appendNotes(0,state520.notes)
 more520(book,'notes',matches.length,6,'Anotações',appendNotes)
 return
 }
if(tab==='Estatísticas'){
 const stats=root.createDiv({cls:'stats31'}),view=statsViews31.includes(p.statsView31)?p.statsView31:'Visão Geral'
 if(!hasPanelStyle1030(root.ownerDocument,'stats31'))mountPanelStyle1030(this,root.ownerDocument,'stats31',`
 .ph-home .stats31{display:grid;container-type:inline-size;gap:15px;min-width:0;color:var(--text-normal)}
 .ph-home .stats31 .statControls313{display:grid;gap:5px;min-width:0;width:100%;margin:0;padding:0}
 .ph-home .stats31 .statTabs31{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:0!important}
 .ph-home.ph-home.ph-home .stats31 .statFilters31{display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:0!important;margin:0!important;width:100%}
 .ph-home .stats31 .statFilters31 select{min-width:0;flex:1 0 90px}
 .ph-home .stats31 .statFilters31>button:not(.ph-action){flex:0 1 auto;min-width:0}
 .ph-home .stats31 .statSwitch31{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:0!important}
 .ph-home .stats31 .statOwners31{grid-template-columns:repeat(3,minmax(0,1fr))}
 .ph-home.ph-home .stats31 :is(.statTabs31,.statSwitch31,.statPeriods314,.favoriteOwners314)>button:enabled:not(.ph-selected):is(:hover,:focus-visible){color:var(--ph-hover,#b58af9)!important;-webkit-text-fill-color:currentColor!important}
 .ph-home .stats31 .statPeriods314{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;min-width:0;width:100%}
 .ph-home .stats31 :is(.statTabs31,.statSwitch31,.statPeriods314,.favoriteOwners314)>button{width:100%;min-width:0;min-height:var(--ph-bar-height,26px)!important;height:auto!important;white-space:normal!important;font-size:11px;line-height:1.2;padding:4px 5px}
 .ph-home.ph-home.ph-home .stats31 .statControls313 .statFilters31.filterWide313{display:flex!important;flex-wrap:wrap;justify-content:stretch;align-items:stretch;gap:5px;margin:0!important}
 .ph-home.ph-home.ph-home .stats31 .statControls313 .statFilters31.filterWide313>select{flex:1 1 105px!important;min-width:0!important;max-width:none!important}
 @container(max-width:340px){
  .ph-home.ph-home.ph-home .stats31 .statControls313 .statFilters31.filterWide313{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr)) repeat(2,var(--ph-bar-height,26px))}
  .ph-home .stats31 .statFilters31 select:only-of-type{grid-column:1/span 2}
 }
 .ph-home .stats31 .statAffinityBody314{display:grid;gap:15px;min-width:0}
 @container(max-width:420px){.ph-home .stats31 .statPeriods314{grid-template-columns:repeat(2,minmax(0,1fr))}}


 .ph-home .stats31 .statNumbers31{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 .ph-home .stats31 .statPair31{grid-template-columns:repeat(2,minmax(0,1fr))}
 .ph-home .stats31 .statNumber31{display:grid!important;grid-template-columns:auto auto;justify-content:center;align-items:center;gap:3px 5px;padding:10px 6px!important;text-align:center;min-width:0;width:100%;height:auto!important;min-height:66px;border:1px solid var(--background-modifier-border)!important;border-radius:6px!important;background:var(--background-primary-alt)!important;box-shadow:none!important}
 .ph-home .stats31 .statNumber31>strong{font-size:21px;font-weight:600;line-height:1.1;font-variant-numeric:tabular-nums}
 .ph-home .stats31 .statNumber31>small{grid-column:1/-1;white-space:normal;line-height:1.25;font-size:11px;color:var(--text-muted)}
 .ph-home .stats31 .statNumber31:not(:has(.ph-icon))>strong{grid-column:1/-1}
 .ph-home .stats31 .statNumber31 .ph-icon svg{width:15px;height:15px}
 .ph-home .stats31 .statLegend31 button{--ph-ink:var(--swatch31)}
 .ph-home .stats31 .statHistogram31 button{--ph-ink:#e1b767}
 .ph-home.ph-home .stats31 :is(button.statNumber31,button.statBar31,.statLegend31 button,.statHistogram31 button):enabled:is(:hover,:focus-visible){color:var(--ph-ink,#b58af9)!important}
 .ph-home.ph-home .stats31 :is(button.statNumber31,button.statBar31,.statLegend31 button,.statHistogram31 button):enabled:is(:hover,:focus-visible)>:is(strong,small,span){color:inherit!important;-webkit-text-fill-color:currentColor!important}
 .ph-home .stats31 .statGrid31{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:stretch}
 .ph-home .stats31 .statCard31{display:grid;min-width:0;gap:12px;padding:15px 16px;border:1px solid var(--background-modifier-border);background:var(--background-primary);border-radius:6px}
 .ph-home .stats31 .statCard31>h4.statOutcome1040{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .ph-home .stats31 .statCard31>h4.statOutcome1040:not(:first-child){border-top:1px solid var(--background-modifier-border);padding-top:12px}
 .ph-home.ph-home .stats31 .statCard31>h4.statOutcome1040>strong{flex:none;margin-inline-start:auto;text-align:right;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--text-normal)!important;-webkit-text-fill-color:currentColor!important}
 .theme-dark .ph-home.ph-home .stats31 .statCard31>h4.statOutcome1040>strong{color:#fff!important}
 .ph-home .stats31 .statCard31>h4{font-size:14px;margin:0;color:var(--text-normal);font-weight:600;line-height:1.35}
 .ph-home .stats31 .pages586{container-type:inline-size;min-width:0;padding:5px 0 7px;color:var(--text-muted)}
 .pagesLine586{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px}
 .pagesTitle586,.pagesLegend586,.pagesLegend586>div{display:flex;align-items:center;justify-content:center;gap:7px;font-size:13px}
 .pagesTitle586 strong{font-size:18px;font-weight:500;color:var(--text-normal);line-height:1.2}
 .pagesTitle586 svg{display:block;width:17px;height:17px;color:#b58af9}
 .pagesBar586{display:flex;gap:2px;overflow:hidden;height:5px;border-radius:5px}
 .pagesBar586:empty{background:var(--background-modifier-border)}
 .pagesLegend586{gap:19px}
 .pagesLegend586>div{font-size:12px}
 .pagesLegend586 span:before{display:inline-block;content:"";width:7px;height:7px;border-radius:2px;background:var(--ink586);margin-right:6px;vertical-align:1px}
 .pagesLegend586 strong{font-size:12px;font-weight:500;color:var(--ink586)}
 @container(max-width:565px){.pagesLegend586{width:100%;justify-content:space-between;gap:3px}}
 @container(max-width:340px){.pagesLegend586>div{flex-direction:column;gap:2px}}

 .ph-home .stats31 .statBars31,.ph-home .stats31 .statTaste31{display:grid;gap:4px}
 .ph-home.ph-home .stats31 :is(button.statBar31,button.statTasteRow31){background:transparent!important;border:none!important;box-shadow:none!important;border-radius:3px!important;margin:0!important;width:100%;padding:4px 2px!important;min-height:29px!important;height:auto!important}
 .ph-home .stats31 .statBar31{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(50px,2fr) 40px;align-items:center;gap:9px;text-align:left;font-size:12px}
 .ph-home .stats31 .statLabel31{white-space:normal;overflow-wrap:normal;min-width:0}
 .ph-home .stats31 .statBar31>strong{font-size:12px;text-align:right;font-variant-numeric:tabular-nums}
 .ph-home.ph-home .stats31 :is(.statBar31>strong,.statCalendarTop31>strong,.statLegend31 strong,.statHistogram31>button>strong){color:var(--text-normal)!important;-webkit-text-fill-color:currentColor!important}
 .ph-home .stats31 .statTrack31{height:7px;min-width:0;border-radius:999px;background:var(--background-modifier-border);overflow:hidden}
 .ph-home .stats31 .statTrack31>div{height:100%;border-radius:999px}
 .ph-home.ph-home .stats31 :is(button.statBar31,button.statTasteRow31):hover{background:var(--background-modifier-hover)!important}
 .ph-home .stats31 .statBand31{display:flex;gap:2px;min-height:10px;border-radius:4px;overflow:hidden}
 .ph-home.ph-home .stats31 .statBand31 button{margin:0!important;min-width:0!important;height:18px!important;min-height:0!important;padding:0!important;border:0!important;border-radius:2px!important;box-shadow:none!important}
 .ph-home .stats31 .statLegend31{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
 .ph-home .stats31 .statLegend31>:is(div,button){display:flex!important;gap:4px;align-items:center;font-size:12px;min-width:0;max-width:100%;line-height:1.2;color:var(--text-muted)}
 .ph-home.ph-home .stats31 .statLegend31>button{width:auto;margin:0!important;padding:2px 0!important;min-height:24px!important;height:auto!important;border:none!important;background:transparent!important;box-shadow:none!important}
 .ph-home .stats31 .statLegend31 .statSwatch31{width:7px;height:7px;background:var(--swatch31);border-radius:2px;flex:none}
 .ph-home .stats31 .statLegend31 strong{font-variant-numeric:tabular-nums;color:var(--text-normal)}
 .ph-home .stats31 .statCalendarCard313{grid-template-columns:minmax(0,1fr) auto;column-gap:8px;align-items:center}
 .ph-home .stats31 .statCalendarCard313>*{grid-column:1/-1}
 .ph-home .stats31 .statCalendarCard313>h4{grid-column:1;grid-row:1;min-width:0}
 .ph-home .stats31 .statCalendarCard313>.statCalendarTop31{grid-column:2;grid-row:1;justify-self:end}
 .ph-home .stats31 .statCalendarTop31{display:flex;justify-content:flex-end;align-items:center;gap:5px;font-size:12px;color:var(--text-muted)}
 .ph-home .stats31 .statCalendarTop31 select{width:auto;min-width:65px}
 .ph-home .stats31 .statCalScroll31{min-width:0;overflow-x:auto;padding:2px}
 .ph-home .stats31 .statCal31{display:grid;gap:3px;min-width:0;max-width:100%;--heatGap31:2px}
 .ph-home .stats31 .statCalMonth31 .statCalendar31{grid-template-rows:auto;grid-auto-flow:row;max-width:calc(var(--c31) * 20px - 2px);width:100%}
 .ph-home .stats31 .statCal31:not(.statCalMonth31){max-width:min(100%,calc(var(--c31) * 18px - 2px))}
 @container(max-width:440px){.ph-home .stats31 .statCalMonth31 .statCalendar31{grid-template-columns:repeat(16,minmax(0,1fr));max-width:318px}}
 .ph-home .stats31 .statMonthLabels31{display:grid;grid-template-columns:repeat(var(--c31),minmax(0,1fr));gap:var(--heatGap31);height:15px;font-size:10px;line-height:1.1;color:var(--text-muted)}
 .ph-home .stats31 .statMonthLabels31 span{white-space:nowrap;overflow:visible}
 .ph-home .stats31 .statCalendar31{display:grid;grid-template-columns:repeat(var(--c31),minmax(0,1fr));grid-template-rows:repeat(7,auto);grid-auto-flow:column;gap:var(--heatGap31);min-width:0}
 .ph-home.ph-home .stats31 .statCalendar31 .statHeat31{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:1;padding:0!important;margin:0!important;border:0!important;border-radius:2px!important;background-color:var(--background-modifier-border);box-shadow:none!important}
 .ph-home .stats31 .statCalendar31 button.statHeat31{cursor:pointer}
 .ph-home .stats31 .statCalendar31 button.statHeat31:is(:hover,:focus-visible,.statHeatActive31){outline:1px solid var(--text-normal);outline-offset:1px;z-index:1}
 .ph-home .stats31 .statHint31,.ph-home .stats31 .statEmpty31{font-size:11px;line-height:1.4;color:var(--text-muted)}
 .ph-home .stats31 .statChips31{display:flex;flex-wrap:wrap;gap:4px}
 .ph-home .stats31 .statChips31>span{border:1px solid;border-radius:8px;padding:1px 6px;font-size:11px}
 .ph-home .stats31 .statTasteRow31{display:grid!important;grid-template-columns:minmax(0,1fr) 94px;gap:10px;text-align:left;align-items:center}
 .ph-home .stats31 .statTasteRow31 strong{display:block;font-size:12px;white-space:normal;line-height:1.35}
 .ph-home .stats31 .statTasteRow31 small{display:block;font-size:11px;white-space:normal;line-height:1.35;color:var(--text-muted)}
 .ph-home .stats31 .statTasteScore31{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;text-align:right;justify-content:stretch;justify-items:stretch;justify-self:stretch;min-width:0;width:100%}
 .ph-home .stats31 .statCompare313{display:grid;gap:3px;min-width:0}
 .ph-home .stats31 .statCompareRow313{display:grid;grid-template-columns:minmax(0,1fr) repeat(2,minmax(0,1fr));align-items:start;gap:8px;padding:5px 0;border-bottom:1px solid var(--background-modifier-border);font-size:12px;min-width:0}
 .ph-home .stats31 .statCompareRow313:last-child{border-bottom:0}
 .ph-home .stats31 .statCompareHead313{color:var(--text-muted);font-size:11px;text-align:center}
 .ph-home.ph-home .stats31 button.statCompareScore313{display:grid!important;grid-template-columns:minmax(0,1fr);gap:4px;text-align:left;align-content:start;justify-content:stretch!important;justify-items:stretch!important;justify-self:stretch!important;box-sizing:border-box;width:100%!important;min-width:0!important;max-width:none!important;min-height:0!important;max-height:none!important;height:auto!important;padding:4px!important;margin:0!important;border:0!important;background:transparent!important;box-shadow:none!important;white-space:normal!important}
 .ph-home .stats31 .statCompareScore313>strong{text-align:right;font-size:12px;justify-self:stretch;line-height:1.35}
 .ph-home .stats31 :is(.statCompareScore313,.statTasteScore31)>.statTrack31{width:100%;min-width:0;justify-self:stretch}
 .ph-home .stats31 .statCompareScore313>small{font-size:10px;line-height:1.2;white-space:normal;overflow-wrap:anywhere;min-width:0;justify-self:stretch;color:var(--text-muted)}
 .ph-home .stats31 .statCompareNull313{text-align:center;color:var(--text-muted)}
 .ph-home .stats31 .statCompareRow313>span{overflow-wrap:anywhere;white-space:normal;align-self:center;min-width:0}
 @container(max-width:400px){.ph-home .stats31 .statCompareRow313{gap:5px;grid-template-columns:minmax(0,1fr) repeat(2,minmax(0,.85fr))}}
 .ph-home .stats31 .statHistogram31{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
 .ph-home.ph-home .stats31 .statHistogram31>button{display:grid;gap:4px;justify-items:center;min-width:0!important;width:100%;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;border:none!important;background:transparent!important;box-shadow:none!important;font-size:10px}
 .ph-home .stats31 .statHistogram31>button>div{width:70%;height:80px;background:var(--background-secondary);border-radius:3px;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden}
 .ph-home .stats31 .statHistogram31>button>div>div{background:#e1b767;width:100%;border-radius:2px}
 .ph-home .stats31 .statHistogram31 small{font-size:9px;white-space:nowrap;color:var(--text-muted)}
 .ph-home .stats31 .statAvg312{grid-template-columns:minmax(0,1fr) auto 40px}
 .ph-home .stats31 .statStars312{position:relative;display:inline-block;line-height:1.1;width:max-content;white-space:nowrap;font-size:19px;letter-spacing:2px;color:var(--background-modifier-border);font-family:Arial,sans-serif}
 .ph-home .stats31 .statStarFill312{position:absolute;inset:0 auto 0 0;overflow:hidden;color:#e1b767}
 .ph-home .stats31 .statStarFill312>span{display:block;width:max-content}
 @container(max-width:340px){.ph-home .stats31 .statStars312{font-size:14px;letter-spacing:1px}.ph-home .stats31 .statAvg312{grid-template-columns:minmax(0,1fr) auto 31px}.ph-home .stats31 .statBar31{gap:5px}}
 @container(max-width:480px){.ph-home .stats31 .statGrid31{grid-template-columns:1fr}.ph-home .stats31 .statTabs31{grid-template-columns:repeat(2,minmax(0,1fr))}.ph-home .stats31 .statNumbers31{grid-template-columns:repeat(2,minmax(0,1fr))}.ph-home .stats31 .statCal31{--heatGap31:2px}.ph-home .stats31 .statCalWide31 .statCal31{min-width:520px}.ph-home .stats31 .statMonthLabels31{font-size:8px}}
 `)
 const controls313=stats.createDiv({cls:'statControls313'}),tabs=controls313.createDiv({cls:'statTabs31'})
 for(const name of statsViews31){const b=button(tabs,name,()=>{p.statsView31=name;redraw()},view===name);b.setAttribute('aria-pressed',String(view===name))}
 const owner313=statsOwner313(scope240.include,p.statsOwner31)
 if(scope240.include){const owners=controls313.createDiv({cls:'statSwitch31 statOwners31'});for(const [id,name] of [['me','Meu Perfil'],['both','Ambos'],['partner','Perfil Dela']]){const active=owner313===id;const b=button(owners,name,()=>{p.statsOwner31=id;redraw()},active);b.setAttribute('aria-pressed',String(active))}}
 const now=date(),range=p.period??'',periods=view==='Visão Geral'||view==='Atividade'?controls313.createDiv({cls:'statPeriods314'}):null
 const filter=controls313.createDiv({cls:'ph-bar statFilters31'})
 if(view==='Visão Geral'||view==='Atividade'){
  const scope=filter.createEl('select',{cls:'scope122'});quietField657(scope,'Registros incluídos')
  scope.createEl('option',{value:'activity',text:'Só Atividade'});scope.createEl('option',{value:'all',text:'Atividade + Cadastros'});scope.value=p.registrations?'all':'activity';scope.onchange=()=>{p.registrations=scope.value==='all';redraw()}
  for(const [id,name] of [['','Tudo'],[now.slice(0,4),'Este Ano'],[now.slice(0,7),'Este Mês']])button(periods,name,()=>{Object.assign(p,{period:id,since:'',until:'',annual:false,year7:null});redraw()},range===id)
  const custom=range==='custom',periodName=custom&&p.since&&p.until?(p.annual?p.since.slice(0,4)+' – '+p.until.slice(0,4):monthLabel(p.since)+' – '+monthLabel(p.until)):'Período'
  const pick=button(periods,periodName,()=>intervalDialog(this.app,p,redraw),custom);quiet657(pick,periodName+' · Escolher Meses ou Anos');pick.addClass('p8-period');icon(pick,'calendar-range','currentColor')
  tint633(scope,preset630('Estatísticas',works,this.settings.filters630).registrations?'all':'activity')
 }
 const catSel=filter.createEl('select');quietField657(catSel,'Mídia');for(const name of ['Todas',...authorSections203])catSel.createEl('option',{value:name,text:name})
 catSel.value=p.cat7||'Todas';catSel.onchange=()=>{p.cat7=catSel.value;redraw()};tint633(catSel,preset630('Estatísticas',works,this.settings.filters630).cat7)
 themeButton30(filter);clear175(filter)
 const ownerWorks=statsOwnerRows312(view==='Acervo'?editions700:works,groups,scope240.include,p.statsOwner31)
 if(library700.sets.length&&view==='Acervo')stats.createEl('small',{text:new Set(ownerWorks.map(workId700)).size+' obras · '+ownerWorks.length+' edições'})
 const durationWorks319=(scope240.source||works).filter(x=>x.m.type==='work'),sizeOf319=collectionLengthOf319(durationWorks319,groups)
 const selected=ownerWorks.filter(x=>(view==='Acervo'||cultural570(x))&&!x.m.phExample161&&(!p.cat7||p.cat7==='Todas'||authorSection203(x.m)===p.cat7)&&(view==='Afinidade'?matchThemes30(x.m,'',p.theme30,displayAffinityTags1038(x,sizeOf319)):matches30(x,'')))
 const makeTaste314=()=>getTaste1030(ownerWorks,'','stats:'+(view==='Acervo'?'ed:':'w:')+owner313,durationWorks319)
 const taste=view==='Afinidade'?makeTaste314():null
 // Gallery state and filters are persisted with the same preferences mechanism as other tabs.
 const statsTicket313=deferScroll24(p)
 Promise.resolve(statsUI31(stats,{app:this.app,p,core:this,rows:selected,works:ownerWorks,groups,read:cached,open,redraw,taste,makeTaste:makeTaste314,icon,keyOf:idx177.key,today:now,showPartner:scope240.include})).finally(()=>finishLocalScroll24(p,statsTicket313))
 return
 }
 if(tab==='Recomendado'){
 const modes=['Todos','Consumir','Comprar'],today370=date()
 p.recommendMode370=modes.includes(p.recommendMode370)?p.recommendMode370:modes[0]
 p.recommendBand372=recommendBands911.includes(p.recommendBand372)?p.recommendBand372:affinityOptions372[0]
 p.recommendShelf370=mediaScope346(p.recommendShelf370)
 mediaStrip252(p.recommendShelf370,'Recomendações por Mídia','Todas as Mídias',name=>{
  if(changeMedia346(this,p,works,groups,name))redraw()
 })
 const controls=bar();controls.addClass('recommendControls370')
 let selected580=[]
 const exportButton580=action(controls,'download','Exportar Recomendado',()=>export580(this.app,selected580,display674))
 exportButton580.addClass('export580')
 const sequence962=sequenceFilter962(scope240,editions700)
 const sequenceButton962=action(controls,'list-ordered','Mostrar Todos os Volumes',()=>{
  p.showVolumes963=!p.showVolumes963;p.limit=this.size
  redraw()
  root.querySelector('.recommendSequence962')?.focus({preventScroll:true})
 })
 sequenceButton962.addClass('recommendSequence962')
 sequenceButton962.classList.toggle('ph-selected',p.showVolumes963===true)
 sequenceButton962.setAttribute('aria-pressed',String(p.showVolumes963===true))
 const q=search9(controls,'Buscar Obra ou Autoria',p.recommendQ370||'')
 choose9(controls,'Exibir',modes,p.recommendMode370,v=>{p.recommendMode370=v;p.limit=this.size;redraw()},'recommendMode370')
 const band=choose9(controls,'Afinidade ou Preço',recommendBands911,p.recommendBand372,v=>{p.recommendBand372=v;p.limit=this.size;redraw()},'recommendBand372');band.addClass('recommendBand372')
 themeButton30(controls)
 const taste=getTaste1030(works,today370,'default')
 const buyTaste1001=purchaseTaste1001(taste)
 const allRows=recommendRows370(works,groups,taste,x=>favorite(x),today370,buyTaste1001)
 const cur900=curationContext900(this,scope240,editions700,Date.now(),'Recomendado'),rare904=rarityContext904(this,scope240,editions700)
 const packages102=groups.some(g=>g.m.purchaseBoxes102?.length)?priorityBoxes102(this,groups,works,scope240,buyTaste1001,{cur:cur900,rare:rare904}):new Map()
 if(packages102.size)for(const {x,b} of boxWishes1021(packages102,allRows,today370)){
  allRows.push({x,mode:'Comprar',reason:'Box na Wishlist',score:b.score,rankScore:b.score})
 }
 const visibleOffers102=(()=>{
  if(!packages102.size)return cur900
  const map=new Map([...cur900.map].filter(([path])=>!packages102.has(path)))
  for(const [path,b] of packages102){
   const hit=cur900.boxMap?.get(b.id)
   if(hit&&!map.has(path))map.set(path,{...hit,x:b.missing.find(v=>v.f.path===path)||b.missing[0]})
  }
  return {...cur900,map}
 })()
 const price102=r=>r.box102?(cur900.boxMap?.get(r.box102.id)?.offers?.[0]||regularBoxPrice1025(this,scope240,r.box102,r.box102.group)||(r.box102.price?{price:r.box102.price}:null)):regularWorkPrice9510(this,scope240,r.x)
 for(const x of editions700)if(x.root700&&wish25(x.m)&&!future261(null,x.m,today370)&&!allRows.some(r=>r.x.f.path===x.f.path)){
  const a=cultural570(x)?buyTaste1001.evaluate(x):null
  allRows.push({x,mode:'Comprar',reason:'Edição desejada',score:a?.score??null,rankScore:a?.rankScore??a?.score??-1})
 }
 {
  const existing=new Set(allRows.map(r=>r.x.f.path))
  for(const {x} of [...cur900.map.values(),...rare904.map.values()])if(!existing.has(x.f.path)){
   const a=cultural570(x)?buyTaste1001.evaluate(x):null
   allRows.push({x,mode:'Comprar',reason:cur900.map.has(x.f.path)?'Curadoria':'Difícil de Encontrar',score:a?.score??null,rankScore:a?.rankScore??a?.score??-1,qualifies:!!a?.qualifies})
   existing.add(x.f.path)
  }
  allRows.sort(scoredFirst911)
  if(!curationFilterStates904.includes(p.curationFilter904))p.curationFilter904=p.curatedOnly900?'curation':'off'
  controls.addClass('curationTools900')
  const filter900=button(controls,'',()=>{p.curationFilter904=curationNext904(p.curationFilter904);paintCurationFilter904(filter900,p.curationFilter904);p.limit=this.size;paint()})
  filter900.addClass('ph-action');filter900.addClass('curationFilter900')
  paintCurationFilter904(filter900,p.curationFilter904)
 }
 clear175(controls)
 activityStyle252()
 if(!hasPanelStyle1030(root.ownerDocument,'recommend370'))mountPanelStyle1030(this,root.ownerDocument,'recommend370',`
 .ph-home .resume650.recommend370{gap:25px 8px;margin-block-start:18px!important}
 .ph-home .resume650.recommend370>div{position:relative;grid-template-columns:minmax(0,1fr) 1px 36px;min-height:72px;overflow:visible}
 ${affinitySealCSS963}
 .ph-home .recommend370 .recommendReason370{display:block;color:var(--ink650);font-size:11px;font-weight:500;line-height:1.25}
 .ph-home.ph-home .recommendControls370 select.recommendBand372{padding-inline:6px 20px!important;font-size:12px!important}
 .ph-home .recommend370>div>button.buyAction290{align-self:start}
 .ph-home .recommend370>div>.other918{grid-area:1/3;place-self:end center;display:grid;place-items:center;width:36px;height:32px;color:var(--ink650);pointer-events:none}
 .ph-home .recommend370>div>:is(.other918,.buyAction290) svg{width:15px!important;height:15px!important;stroke-width:1.6}
 .ph-home .recommend370 .other918 svg{color:inherit}

 `)
 const result=root.createDiv({cls:'recommendResults370'})
 const card=(host,r)=>{
  const x=r.x,m=x.m,c=cardColor911(m)
  const row=scrollKey24(host.createDiv(),'recommend',x.f.path)
  row.style.setProperty('--ink650',c)
  const go=row.createEl('button',{cls:'open650'});go.onclick=()=>open(r.box102?.group||x)
  const flag900=r.box102?cur900.boxMap?.get(r.box102.id):cur900.map.get(x.f.path)
  const rare=r.box102?rare904.boxMap?.get(r.box102.id):rare904.map.get(x.f.path)
  const boxObs=r.box102&&!flag900?regularBoxPrice1025(this,scope240,r.box102,r.box102.group):null
 if(r.box102)drawBox102(this,go,r.box102,x,cover,filterAbort313.signal,markedTitle240,display674,r.reason,flag900,boxObs)
 else{
  cover(go.createDiv(),x)
  const copy=go.createDiv({cls:'copy650'})
  markedTitle240(copy.createEl('strong',{text:title(x)}),x)
  creditLine1030(copy.createEl('small',{cls:'homeAuthor291'}),creditNames1030(m.creator,display674))
  const flagged900=cur900.map.get(x.f.path)
  if(flagged900)curationPriceLine900(copy,flagged900)
  else copy.createEl('small',{cls:'recommendReason370',text:present(r.reason)})
  if(!flagged900)regularPriceLine957(copy,this,scope240,x)
 }
  if(Number.isFinite(r.score))affinitySeal963(row,this,x,(r.mode==='Comprar'?buyTaste1001:taste).evaluate(x),'',r.score)
  curationCardMark959(row,flag900,rare)
  if(r.mode==='Comprar'){
   if(!Number.isFinite(r.score)){
    const other=row.createSpan({cls:'other918'})
    other.setAttribute('aria-hidden','true')
    setIcon(other,oracleTypes206.Outros[0])
   }
   const purchase=action(row,'shopping-bag','Comprar · '+(r.box102?.title||title(x)),e=>{e?.preventDefault();e?.stopPropagation();menu639(purchase,this,x.f,m,flag900,r.box102)})
   purchase.addClass('buyAction290');purchase.setAttribute('aria-haspopup','menu')
  }else action(row,'list-plus','Registrar Progresso · '+title(x),()=>openProgress200(this,x.f,m))
 }
 const paint=()=>localScroll24(root,()=>{
  result.empty()
  const shownBoxes102=new Set()
  const rows=allRows.flatMap(r=>{
   const b=r.mode==='Comprar'&&packages102.get(r.x.f.path)
   return b?[{...r,box102:b,score:b.score,rankScore:b.score}]:[r]
  }).filter(r=>(p.showVolumes963===true||sequence962(r.x,r.mode))&&curationMatches904(p.curationFilter904,r.box102?cur900.boxMap?.has(r.box102.id):cur900.map.has(r.x.f.path),r.box102?rare904.boxMap?.has(r.box102.id):rare904.map.has(r.x.f.path))&&mediaMatches346(r.x.m,p.recommendShelf370)&&(p.recommendMode370==='Todos'||r.mode===p.recommendMode370)&&matchesBand911(r.score,p.recommendBand372)&&(fits(r.x,p.recommendQ370,true)||r.box102&&fits({...r.x,m:{...r.x.m,title:r.box102.title}},p.recommendQ370,true))).filter(r=>{
   if(!r.box102)return true
   if(shownBoxes102.has(r.box102))return false
   shownBoxes102.add(r.box102);return true
  })
  if(shownBoxes102.size)rows.sort(scoredFirst911)
  if(p.recommendBand372==='Inteligente'){
   const plan=homePlan290(works,groups,x=>favorite(x),today370,x=>taste.evaluate(x).score).buy
   for(const x of editions700)if(x.root700&&wish25(x.m)&&!future261(null,x.m,today370)&&!plan.some(r=>r.x.f.path===x.f.path)){
    plan.push({x,rank:4,fav:!!favorite(x)})
   }
   intelligentOrder1012(rows,visibleOffers102,plan,buyTaste1001,price102)
  }else orderRecommendations914(rows,visibleOffers102.map,p.recommendBand372,price102)
  selected580=rows;exportButton580.disabled=!rows.length
  const host=result.createDiv({cls:'resume650 buy290 recommend370'})
  let shown=Math.min(rows.length,Math.max(24,p.limit||24))
  for(const r of rows.slice(0,shown))card(host,r)
  if(!rows.length)host.createEl('small',{cls:'empty291',text:'Nenhuma obra com estes filtros.'})
  if(shown<rows.length){
   const more=more254(result,()=>localScroll24(root,()=>{
    const start=shown;shown=Math.min(rows.length,shown+40);p.limit=shown
    for(const r of rows.slice(start,shown))card(host,r)
    if(shown>=rows.length)more.remove()
   }))
  }
 })
 q.oninput=()=>{p.recommendQ370=q.value;p.limit=this.size;paint()}
 paint()
 // As dates pass, refresh candidate availability without touching consumption.
 const tomorrow=new Date();tomorrow.setHours(24,0,0,0)
 p.homeTimer291=setTimeout(()=>{if(this.panels.has(p)&&p.tab==='Recomendado'&&!p.path)this.queue24(p)},Math.max(50,Math.min(+tomorrow,cur900.expires??Infinity,rare904.expires??Infinity)-Date.now()+50))
 return
 }
 if(tab==='Início'){
 const {collectionMeta272,available209,active}=focusLists1032()
 const snoozedFocus291=new Set(queuePrefs291(this.settings,'resume').deferred.map(x=>x.path));
 const focus=works.find(x=>cultural570(x)&&x.f.path===(this.settings.focus9||p.focus))||active.find(x=>!snoozedFocus291.has(x.f.path))||works.find(x=>cultural570(x)&&!snoozedFocus291.has(x.f.path));
 const log9=x=>openProgress200(this,x.f,x.m);
 if(focus){
const row=root.createDiv({cls:'p11-feature'}),book=row.createEl('button',{cls:'p9-book'});book.onclick=()=>open(focus);cover(book,focus)
 const level206=shade206(focus.m,date(),lookup(focus.m.collection)?.m)
 if(level206){
  row.addClass('mutedFocus206')
  row.style.setProperty('--focus-gray206',String(level206))
  book.style.removeProperty('filter')
 }
const info=row.createDiv({cls:'p11-info'}),m=focus.m,pr=progress(m);
 row.style.setProperty('--hue',(mediaTone213(m)||kinds.work)[1]);
 const line=info.createDiv({cls:'p11-ident'});
 partnerBadge240(line,mark240(focus))
 const name=line.createEl('button',{cls:'p11-name',text:title(focus)});name.onclick=()=>open(focus);
 action(line,'search','Trocar Obra em Foco',pickFocus)
 const chosen206=oracleSelection206(this.settings.oracleMedia206)
 const [glyph206,tint206,colors209]=oracleMark206(chosen206)
 const label206=chosen206.join(', ')||'Todas as Mídias'
 const picker206=button(row,'',()=>oracleDialog206(this,available209,focus,(choice,bands)=>{
  this.settings.oracleMedia206=choice
  this.settings.oracleBands582=bands
  this.save()
  for(const other of this.panels||[])if(other!==p&&other.tab==='Início')this.queue24(other)
  if(p.tab==='Início'&&!p.path){
   redraw()
   root.querySelector('.oraclePicker206')?.focus({preventScroll:true})
  }
 },collectionMeta272,null,taste31))
 picker206.classList.add('ph-action','oracle121','oraclePicker206')
 const ot=themeButton30(row,this.settings.oracleThemes30||[],ts=>{this.settings.oracleThemes30=ts;this.save();redraw()});ot.classList.add('oracle121','oracleTags311')
 quiet657(picker206,'Filtros do Oráculo · '+[label206,...bands582(this.settings.oracleBands582)].join(' · '))
 picker206.setAttribute('aria-haspopup','dialog')
 picker206.style.setProperty('--picker206',chosen206.length||!bands582(this.settings.oracleBands582).length?tint206:'#b58af9')
 if(colors209)oracleLayers209(picker206,colors209)
 else icon(picker206,glyph206,'currentColor')
 const roll206=action(row,'orbit','Oráculo · Sortear Obra em Foco',()=>{
 const filter=oracleSelection206(this.settings.oracleMedia206)
 let bag=oracleBag206(available209,focus.f.path,filter,date(),collectionMeta272,bands582(this.settings.oracleBands582),taste31,this.settings.oracleThemes30)
 if(!bag.length)return new Notice('Nenhuma outra obra disponível com estes filtros.')
 const fresh=bag.filter(w=>w.f.path!==p.lastOracle)
 if(fresh.length)bag=fresh
 const selected=bag[Math.floor(Math.random()*bag.length)]
 p.lastOracle=focus.f.path;p.focus=this.settings.focus9=selected.f.path;this.save();redraw()
 })
 roll206.classList.add('oracle121','oracleRoll206')
 const byline=info.createDiv({cls:'p11-author'})
 creditLine1030(byline.createEl('span',{cls:'creditInline1030'}),creditNames1030(m.creator,display674),' · ',[present(m.format),m.platform,m.volume&&volumes22(m,[])?'Vol. '+m.volume:''].filter(Boolean));
 release123(byline,m)
 workMark668(byline,m)
 const state=info.createDiv({cls:'p11-state'});flag(state,m);
 if(pr)state.createEl('span',{text:(game(m.format)&&m.platinum&&!platinumPending920(m)?'Platina · ':'')+mark(pr.n,pr.t,pr.u,pr.season)});
 if(m.date)state.title='Último Registro · '+stamp(m.date);
 if(pr?.t>0){const track=info.createDiv({cls:'p14-track'});track.createDiv().style.width=Math.max(0,Math.min(100,100*pr.n/pr.t))+'%'}
 const controls=info.createDiv({cls:'p11-actions'});
 action(controls,'list-plus','Registrar Progresso',()=>log9(focus));action(controls,'sticky-note','Anotar',()=>notePicker(focus.f));
 const review11=action(controls,'feather',m.review?'Editar Resenha':'Escrever Resenha',()=>new Review(this,focus.f).open());
 review11.addClass('p11-write');
 row.onclick=e=>{if(!e.target.closest('button'))open(focus)};






 const now=new Date(),today=date(),moon=Math.round((now-Date.UTC(2000,0,6,18,14))/86400000/29.53059*8);
 const phase=['Nova','Crescente','Quarto Crescente','Gibosa Crescente','Cheia','Gibosa Minguante','Quarto Minguante','Minguante'][(moon%8+8)%8];
 const cal=row.createEl('button',{cls:'p11-sky'});
 quietField657(cal,'Ver Hoje na Cronologia · Lua '+phase+' (aprox.)')
 cal.onclick=()=>go('Cronologia',null,false,{span630:'Hoje'});
const sky=cal.createDiv({cls:'p11-orbit'});sky.setAttribute('aria-hidden','true');
 const disk=sky.createDiv(),idx=(moon%8+8)%8;
 disk.style.setProperty('--lit',String([0,18,50,82,100,82,50,18][idx])+'%');
 disk.style.setProperty('--dir',idx>4?'to left':'to right');
 cal.createEl('span',{text:['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][now.getDay()]});
const dt=cal.createDiv({cls:'p11-date'});const digits=String(now.getDate()).padStart(2,'0'),number=dt.createEl('strong',{text:digits[0]});number.createEl('span',{cls:'p13-unit',text:digits[1]});dt.createEl('span',{text:now.toLocaleDateString('pt-BR',{month:'short'}).replace('.','').toUpperCase()});
cal.createEl('small',{text:phase.replace(' ','\n')});

 }else button(bar(),'Adicionar Obra',()=>create('obra')).addClass('addWork105');
if(this.settings.filters630?.showEchoes253!==false)magic()
 const today325=today1030,taste31=getTaste1030(works,today325,'default')
 const buyTaste1001=purchaseTaste1001(taste31)
 const affinity291=x=>taste31.evaluate(x).score
 const home290=homePlan290(works,groups,x=>favorite(x),today325,affinity291,panelMembers1032)
 for(const x of editions700)if(x.root700&&wish25(x.m)&&!future261(null,x.m,today325)&&!home290.buy.some(b=>b.x.f.path===x.f.path)){
  home290.buy.push({x,rank:4,reason:'Edição desejada',when:'',fav:!!favorite(x),affinity:buyTaste1001.evaluate(x).score});home290.hasWishlist=true
 }
 const suggested290=new Map(home290.resume.map(r=>[r.x.f.path,r.reason]))
 const resumeRows291=[...new Map([...active,...home290.resume.map(r=>r.x)].map(x=>[x.f.path,x])).values()].filter(w=>w.f.path!==focus?.f.path)
 const now979=Date.now(),base979=curationContext900(this,scope240,editions700,now979,'Início',{}),rare959=rarityContext904(this,scope240,editions700,now979)
 const packages102=groups.some(g=>g.m.purchaseBoxes102?.length)?priorityBoxes102(this,groups,works,scope240,buyTaste1001,{cur:base979,rare:rare959}):new Map()
 if(packages102.size)for(const {x,b} of boxWishes1021(packages102,home290.buy,today325)){
  home290.buy.push({x,rank:4,reason:'Box na Wishlist',when:'',fav:!!favorite(x),affinity:b.score})
  home290.hasWishlist=true
 }
 const boxRep1025=b=>b.missing.find(v=>!v.m.phExample161&&!future261(b.group.m,v.m,today325))||b.missing[0]
 const current102=(()=>{
  if(!packages102.size)return base979
  const map=new Map([...base979.map].filter(([path])=>!packages102.has(path)))
  for(const b of new Set(packages102.values())){
   const hit=base979.boxMap?.get(b.id),rep=hit&&boxRep1025(b)
   if(hit&&rep)map.set(rep.f.path,{...hit,x:rep})
  }
  return {...base979,map}
 })()
 const purchaseTaste102=packages102.size?{...buyTaste1001,evaluate:x=>{
  const b=packages102.get(x.f.path),a=buyTaste1001.evaluate(x)
  return b?{...a,score:b.score,rankPriority:b.score,priorityScore:b.score}:a
 }}:buyTaste1001
 const homeRarity959=(row,x)=>curationCardMark959(row,null,rare959.map.get(x.f.path))
 const buyRows291=base979.active?[...current102.map.values()].map(r=>r.x):home290.buy.map(r=>r.x),reason291=new Map(home290.buy.map(r=>[r.x.f.path,r.reason]))
 const sequence962=sequenceFilter962(scope240,editions700)
 const prefs291=Object.fromEntries(homeKinds291.map(k=>[k,{...queuePrefs291(this.settings,k),sequenceFilter962:x=>sequence962(x,k)}]))
 const rotation325=buyRotation325(this.settings,today325),next=queueVisible291(resumeRows291,prefs291.resume,taste31)
 const prices979=new Map()
 const priceOf979=x=>{
   if(packages102.has(x.f.path)){
    const b=packages102.get(x.f.path)
    return base979.boxMap?.get(b.id)?.offers?.[0]?.price??regularBoxPrice1025(this,scope240,b,b.group)?.price??b.price
   }
   if(!prices979.has(x.f.path))prices979.set(x.f.path,regularWorkPrice9510(this,scope240,x)?.price)
   return prices979.get(x.f.path)
 }
 const selectBuy979=(prefs,settings)=>{
  if(!packages102.size)return buySelection979(base979,rare959.map,prefs,settings,home290.buy,buyTaste1001,rotation325,priceOf979)
  const seen=new Set(),plan=home290.buy.filter(({x})=>{
   const b=packages102.get(x.f.path)
   if(!b)return true
   if(seen.has(b)||prefs.sequenceFilter962&&!prefs.sequenceFilter962(x))return false
   seen.add(b);return true
  })
  const rarity=new Map([...rare959.map].filter(([path])=>!packages102.has(path)))
  for(const b of new Set(packages102.values())){
   const hit=rare959.boxMap?.get(b.id),rep=hit&&boxRep1025(b)
   if(hit&&rep)rarity.set(rep.f.path,{...hit,x:rep})
  }
  const selection=buySelection979(current102,rarity,prefs,settings,plan,purchaseTaste102,rotation325,priceOf979)
  const last=selection.recommended.at(-1)
  if(last&&selection.paired.length<selection.recommended.length&&packages102.has(last.x.f.path)){
   selection.paired=selection.recommended
   selection.items=selection.paired.map(r=>r.x)
  }
  return selection
 }
 const {ctx:cur900,recommended:recommended31,paired:paired325,items:buyNext291}=selectBuy979(prefs291.buy,this.settings)
 for(const r of recommended31)reason291.set(r.x.f.path,r.reasonText||shortBuyReason312(r.reason))
 activityStyle252()
 const redraw291=()=>{if(this.panels.has(p)&&p.tab==='Início'&&!p.path)redraw();for(const other of this.panels)if(other!==p&&other.tab==='Início')this.queue24(other)}
 const tomorrow2120=new Date();tomorrow2120.setHours(24,0,0,0)
 const expiry291=[+tomorrow2120,...(cur900.expires?[cur900.expires]:[]),...(rare959.expires?[rare959.expires]:[]),...homeKinds291.flatMap(k=>prefs291[k].deferred).filter(x=>x.until!==null).map(x=>x.until)]
 if(expiry291.length)p.homeTimer291=setTimeout(()=>{if(this.panels.has(p)&&p.tab==='Início'&&!p.path)this.queue24(p)},Math.min(2147483000,Math.max(50,Math.min(...expiry291)-Date.now()+50)))
 const section291=(kind,rows,available)=>{
  const pref=prefs291[kind],name=kind==='buy'&&cur900.active?'Curadoria':homeLabels291[kind],h=section3(root,name)
  h.addClass('homeSection291');h.setAttribute('data-queue291',kind)
  const tools=h.createDiv({cls:'homeTools291'}),[glyph,tint,colors]=oracleMark206(pref.media)
  const filtered582=!!(pref.media.length||pref.bands.length||pref.showVolumes964||kind==='buy'&&curationMax902(this.settings)!==null)
  const filter=button(tools,'',()=>oracleDialog206(this,available,null,(media,bands,showVolumes964,priceDraft)=>updateHome291(this,kind,p=>({...p,media,bands,showVolumes964}),redraw291,priceDraft),null,{
    kind,media:pref.media,bands:pref.bands,showVolumes964:pref.showVolumes964,count:(media,bands,showVolumes964,priceDraft)=>{
      const draft={...pref,media,bands,showVolumes964}
      return kind==='buy'?selectBuy979(draft,priceDraft).items.length:queueVisible291(rows,draft,taste31).length
    }
  }))
  filter.addClass('homeFilter291');filter.classList.toggle('active291',filtered582)
  filter.setAttribute('aria-pressed',String(filtered582));filter.setAttribute('aria-haspopup','dialog')
  filter.style.setProperty('--toolInk291',pref.media.length||!filtered582?tint:'#b58af9')
  quiet657(filter,['Filtros',name,pref.media.join(', ')||'Todas as Mídias',...pref.bands].join(' · '))
  if(colors)oracleLayers209(filter,colors);else icon(filter,glyph,'currentColor')
  themeButton30(tools,pref.themes,ts=>updateHome291(this,kind,p=>({...p,themes:ts}),redraw291))
  const deferredRows=kind==='buy'?[...new Map([...rows,...available].map(x=>[x.f.path,x])).values()]:rows
  const count=pref.deferred.filter(item=>deferredRows.some(x=>queueIdentity320(x)===item.path)).length
  const clock=action(tools,'clock','Ver adiadas · '+name+(count?' · '+count:''),()=>deferredDialog291(this,kind,deferredRows,redraw291))
  clock.addClass('homeDeferred291');clock.classList.toggle('active291',!!count);clock.setAttribute('aria-haspopup','dialog')
  if(count)clock.style.setProperty('--toolInk291','#e1b767')
  return h
 }
 section291('resume',resumeRows291,works)
 const dest=root.createDiv({cls:'resume650 continue290'})
 const defer291=(row,kind,x)=>{const b=action(row,'clock','Adiar · '+title(x)+(x.launch320?' · '+x.launch320.label:''),()=>chooseDelay291(this,kind,x,redraw291));b.addClass('deferAction291');b.setAttribute('aria-haspopup','dialog')}

orderResume291(next,this.settings.order12,x=>taste31.evaluate(x).rankScore??affinity291(x),title)
 homeQueue292(root,dest,next,x=>{
 const r=gray160(scrollKey24(dest.createDiv(),'resume',x.f.path),x),m=x.m,nextEp=nextEpisode200(m),sr=nextEp&&seasonStats174(m).rows.find(a=>a.id===nextEp.sn),pr=sr?{n:sr.n,t:sr.available,u:'Episódios',season:sr.id}:progress(m),col=platinumPending920(m)?tone(states[0]):(mediaTone213(m)||kinds.work)[1]
 r.style.setProperty('--ink650',col)
 homeRarity959(r,x)
 const go=r.createEl('button',{cls:'open650'})
 go.onclick=()=>open(x)
 cover(go.createDiv(),x)
 const copy=go.createDiv({cls:'copy650'})
 markedTitle240(copy.createEl('strong',{text:title(x)}),x)
 creditLine1030(copy.createEl('small',{cls:'homeAuthor291'}),creditNames1030(m.creator,display674))
 if(normalize(m.status)===states[0]||platinumPending920(m)){
 const platinum=game(m.format)&&m.platinum
 const pct=game(m.format)?pr?.n??null:pr?.t>0&&pr.n!=null&&String(pr.n).trim()!==''&&Number.isFinite(+pr.n)&&Number.isFinite(+pr.t)?Math.max(0,Math.min(100,Math.round(100*pr.n/pr.t))):null
  if(pct!=null){
   const line=copy.createDiv({cls:'resumeProgress291'})
   const at=platinum?'Platina':pr.u!=='%'?[pr.season?'T'+pr.season:'',String(pr.n??0)+'/'+pr.t].filter(Boolean).join(' · '):''
   if(at)line.createEl('small',{cls:'consumed291',text:at})
   line.createDiv({cls:'track650'}).createEl('i').style.width=pct+'%'
   line.createEl('small',{cls:'percent291',text:pct+'%'})
  }else copy.createEl('small',platinum?{cls:'consumed291',text:'Platina'}:{cls:'buyReason290',text:present(states[0])})
 }else if(suggested290.has(x.f.path))copy.createEl('small',{cls:'buyReason290',text:present(suggested290.get(x.f.path))})
 defer291(r,'resume',x)
 action(r,'list-plus','Registrar Progresso · '+title(x),()=>log9(x))
 },p,'resume')
 if(!next.length)dest.createEl('small',{cls:'empty291',text:'Nenhuma recomendação.'})
 if(cur900.active||home290.buy.length||home290.hasWishlist||prefs291.buy.bands.length||prefs291.buy.media.length||prefs291.buy.deferred.length){
  section291('buy',buyRows291,cur900.active?buyRows291:editions700.filter(x=>wish25(x.m)))
  mountPanelStyle1030(this,root.ownerDocument,'affinitySeal963',affinitySealCSS963)
  const buy=root.createDiv({cls:'resume650 buy290'})
  buyNext291.sort((a,b)=>Number(cultural570(b))-Number(cultural570(a)))
  homeQueue292(root,buy,buyNext291,x=>{
   const reason=reason291.get(x.f.path)
   const m=x.m,c=cardColor911(m)
   const row=scrollKey24(buy.createDiv(),'buy',x.f.path);hoverThemes30(row,x)
   const box102=packages102.get(x.f.path)
   if(box102)curationCardMark959(row,null,rare959.boxMap?.get(box102.id))
   else homeRarity959(row,x)
   row.style.setProperty('--ink650',c)
   if(cultural570(x))affinitySeal963(row,this,x,purchaseTaste102.evaluate(x),'affinityBuy963')
   const go=row.createEl('button',{cls:'open650'})
   go.onclick=()=>open(box102?.group||x)
   const flag900=cur900.map.get(x.f.path)
   const boxObs=box102&&!flag900?regularBoxPrice1025(this,scope240,box102,box102.group):null
   if(box102)drawBox102(this,go,box102,x,cover,filterAbort313.signal,markedTitle240,display674,reason,flag900,boxObs)
   else{
   cover(go.createDiv(),x)
   const copy=go.createDiv({cls:'copy650'})
   markedTitle240(copy.createEl('strong',{text:title(x)}),x)
   creditLine1030(copy.createEl('small',{cls:'homeAuthor291'}),creditNames1030(m.creator,display674))
   if(flag900)curationPriceLine900(copy,flag900)
   else if(!product570(m.format)||reason&&reason!=='Wishlist')copy.createEl('small',{cls:'buyReason290',text:reason||''})
   if(!flag900)regularPriceLine957(copy,this,scope240,x)
   }
   defer291(row,'buy',x)
   const purchase=action(row,'shopping-bag','Comprar · '+(box102?.title||title(x)),e=>{
    e?.preventDefault();e?.stopPropagation();menu639(purchase,this,x.f,m,flag900,box102)
   })
   purchase.addClass('buyAction290');purchase.setAttribute('aria-haspopup','menu')
  },p,'buy')
  if(!buyNext291.length)buy.createEl('small',{cls:'empty291',text:cur900.active?'Nenhuma oportunidade verificada neste filtro.':recommended31.length===1?'Apenas uma compra elegível neste filtro.':'Nenhuma compra prioritária no momento.'})
  if(!cur900.active&&recordBuyRotation325(this.settings,rotation325.day,paired325))void this.save()
 }
const launchStart2121=root.childElementCount
try{launches121({section291,taste31,pref:prefs291.launch,defer291,log9,homeRarity959})}
catch(err){
 // Descarte apenas o painel parcial; uma falha não interrompe o restante do Início.
 while(root.childElementCount>launchStart2121)root.lastElementChild.remove()
 console.error('Phantasmagoria · Lançamentos',err)
 new Notice('Não foi possível exibir Lançamentos. Atualize a página.')
}
const guide917=this.settings.filters630?.showRatingGuide447!==false?{stamps:new Map()}:null
if(guide917)ratingGuide447(root,works,groups,scope240.full,title,cover,open,guide917)
section3(root,'Atualizações Recentes');
 const out=root.createDiv({cls:'updates650'}),owner=p.md,events=notes.map(x=>({x,d:x.m.date,time:x.m.noteTime||''})),scrollTicket=deferScroll24(p);
 recentMore452(root,go);
 (async()=>{
 let failed=0;
 for(const x of works)if(x.m.review)events.push({x,d:x.m.reviewDay||x.m.date,time:x.m.reviewClock||'',review:true});
 const recentLimit312=24
 for(let i=0;i<works.length;i+=8){
  await yield24()
  if(p.md!==owner)return
  const loaded=await Promise.all(works.slice(i,i+8).map(async x=>{
   const forGuide=guide917&&x.m.rating>0&&!x.m.phExample161&&!scope240.full.has(x.f.path)
   try{const rows=history(splitDoc(await cached(x.f)).body,true)
    return {x,rows,forGuide}
   }catch{failed++;return null}
  }))
  if(p.md!==owner)return
  for(const item of loaded)if(item){
   const {x,rows,forGuide}=item
   if(forGuide)guide917.stamps.set(x.f.path,guideStamp917(rows))
   for(const rec of rows)events.push({x,d:rec.date,time:rec.data.time||'',rec})
  }
 }
 if(p.md!==owner)return
 guide917?.finish()
 events.sort(activityOrder1032)
 const recentCards1032=activityRecent1032(activityDecks1032(events,lookup,identities240(all)),recentLimit312)
 for(const item of recentCards1032)activityDeckCard1032(out,item,owner)
 if(failed)out.createDiv({text:'Fichas sem acesso · '+failed});
 else if(!events.length)out.createDiv({text:'Seus registros e anotações aparecerão aqui.'})
 })().catch(err=>console.error(err)).finally(()=>finishLocalScroll24(p,scrollTicket));











 }else if(tab==='Estante'){

 let groupOn207=grouped207(this.settings)
 const current21=shelfValues21(works,p,groupOn207)
 Object.assign(p,current21.out)
 mediaStrip252(p.shelf,'Estante por Tipo','Todas as Estantes',name=>{
  if(changeMedia346(this,p,works,groups,name))redraw()
 })
 const groupedWorks22=expand22(editions700,lookup,true)
 const editionMode700=this.settings.groupEditions700!==false
 const has700=x=>!!coverFile281(this.app,x)
 const matchedShelf21=index207=>(index207?groupedWorks22:editions700).filter(x=>matchesShelf21(x.m,p)&&
   (!p.use700||!x.root700&&((x.m.status!==states[2])===(p.use700==='used'))||x.root700&&!!x.root700.m.used700?.includes(x.m.edition700)===(p.use700==='used'))&&
   (!p.favShelf160||favorite(x)||(index207?.has(x.m.collection)&&favorite(index207.get(x.m.collection).group)))&&
   (!p.author126||people.get(idx177.key(p.author126))?.books.some(y=>workId700(y)===workId700(x)))&&fits(x,p.query9,!index207,index207?.get(x.m.collection)?.group)&&
   matchStatus209(x.m,p.status,index207)&&(!p.finished||x.m.status==='Concluído'&&String((game(x.m.format)||x.m.consumo261)&&x.m.finished||x.m.date).startsWith(p.finished)))
 const bar21=bar();bar21.addClass('shelfTools21')
const picker126=action(bar21,'users',p.author126?'Remover Filtro de Autoria · '+p.author126:'Autores e Criadores',()=>{
 if(!p.author126){const matched=new Set(matchedShelf21(groupOn207?indexed207:null).map(workId700));return authors(works.filter(x=>matched.has(workId700(x))))}
 p.author126='';p.limit=this.size;redraw()
})
picker126.setAttribute('aria-pressed',String(!!p.author126))
if(p.author126)picker126.addClass('ph-selected')
 const fullGroups360=groups207(works,lookup),indexed207=sectionGroups22(fullGroups360,p)
 const search207=bar21.createDiv({cls:'shelfSearch207'})
 const groupButton207=action(search207,'library','Agrupar Coleções',()=>{
  groupOn207=!groupOn207
  this.settings.groupShelf207=groupOn207
  this.save()
  p.limit=this.size
  if(!groupOn207&&p.status===current209)p.status=''
  redraw()
  root.querySelector('.group207')?.focus({preventScroll:true})
  for(const other of this.panels||[])if(other!==p&&other.tab==='Estante')this.queue24(other)
 })
 groupButton207.addClass('group207')
 const sync207=()=>{
  groupButton207.classList.toggle('ph-selected',groupOn207)
  groupButton207.setAttribute('aria-pressed',String(groupOn207))
 }
 sync207()
 const q=search9(search207,'Buscar Obra',p.query9||''),filters=bar();filters.addClass('p9-filters');
 if(p.author126){q.placeholder=p.author126;q.addClass('byAuthor128');}
 const shelfBase633=filterBase211()
 filterFields252(filters,current21.fields,shelfBase633,'sort8','favShelf160')
 if(!product570(p.format8))themeButton30(bar21);toggle160(bar21,'favShelf160')
 clear175(bar21,shelfBase633)
 if(library700.sets.length){
  const use=filters.createEl('select');quietField657(use,'Uso da edição')
  for(const [value,text] of [['','Uso da edição'],['used','Utilizada'],['unused','Sem uso']])use.createEl('option',{value,text})
  use.value=p.use700||'';use.onchange=()=>{p.use700=use.value;p.limit=this.size;redraw()}
  filters.style.setProperty('grid-template-columns','repeat(auto-fit,minmax(105px,1fr))','important')
 }
 if(p.finished)button(bar(),'Concluídas no Mês ×',()=>{p.finished='';redraw()},true);
 const results=root.createDiv();let activity360
 const waiting360=['recent','old'].includes(p.sort8)
 q.oninput=()=>{p.query9=q.value;p.limit=this.size;paint()};const paint=()=>localScroll24(root,()=>{results.empty();
 if(waiting360&&!activity360){results.createEl('p',{text:'Ordenando por Atividade…'});return}
 const eligible700=matchedShelf21(groupOn207?indexed207:null)
 const grouped700=collapse700(eligible700,has700)
 const index207=groupOn207?visibleGroups612(grouped700,fullGroups360,p.status):null
 if(index207&&library700.sets.length){
  const visible=new Map()
  for(const x of grouped700)if(x.root700||x.stack700)visible.set(workId700(x),x)
  for(const [k,e] of index207)if(e.vs.some(w=>visible.has(workId700(w)))){
   const vs=e.vs.map(w=>visible.get(workId700(w))||w)
   index207.set(k,{...e,vs,partial612:true,group:{...e.group,m:{...e.group.m,cover:''}}})
  }
 }
 const matched207=editionMode700?grouped700:eligible700
 if(!editionMode700&&index207)for(const x of grouped700)if(x.stack700?.length>1)index207.delete(x.m.collection)
 const show=shelfRows207(matched207,index207,p.sort8,favorite,title,display674,fullGroups360,activity360,p.query9)
 const host=results.createDiv({cls:'ph-grid'}),render207=cards207(results,host,index207)
 const append24=start=>{for(const x of show.slice(start,p.limit))render207(x)}
 append24(0)
 if(!show.length)results.createEl('p',{text:'Nenhuma obra com estes filtros.'})
 if(show.length>p.limit){
 const more=more254(results,()=>{
 const start=p.limit;p.limit+=60;append24(start)
 if(p.limit>=show.length)more.remove()
 })
 }
 });paint();
 if(waiting360){
  const ticket=deferScroll24(p)
  activityDates360(works,cached,filterAbort313.signal,this.activityDates360||(this.activityDates360=new Map())).then(values=>{
   if(!filterAbort313.signal.aborted&&results.isConnected){activity360=values;paint()}
  }).catch(console.error).finally(()=>finishLocalScroll24(p,ticket))
 }
 }else if(tab==='Coleções'){
 const current252=collectionValues252(editions700,p,groups)
 Object.assign(p,current252.out)
 mediaStrip252(p.collectionShelf252,'Coleções por Tipo','Todas as Coleções',name=>{
  if(changeMedia346(this,p,works,groups,name))redraw()
 })
 const waiting360=['recent','old'].includes(dateSortKey360(p.co9))
 let activity360
 const sorted360=()=>collectionRows252(groups,works,p,favorite,title,display674,n=>idx177.key(n),activity360,editions700,x=>!!coverFile281(this.app,x))
 let rows252=sorted360()
 const tools=bar();tools.addClass('shelfTools21')
 const picker=action(tools,'users',p.groupAuthor252?'Remover Filtro de Autoria · '+p.groupAuthor252:'Autores e Criadores',()=>{
  if(p.groupAuthor252){p.groupAuthor252='';redraw();return}
  const catalog=new Map(),visible=[]
  for(const {x,hits,credits} of rows252){
   if(!fits(x,q.value)&&!hits.some(w=>fits(w,q.value,false,x)))continue
   visible.push(x)
   for(const [id,name] of credits){
    if(!catalog.has(id))catalog.set(id,{name,m:people.get(id)?.m,books:[]})
    catalog.get(id).books.push(x)
   }
  }
  authors(visible,'groupAuthor252',catalog)
 })
 picker.setAttribute('aria-pressed',String(!!p.groupAuthor252))
 if(p.groupAuthor252)picker.addClass('ph-selected')
 const q=search9(tools,'Buscar Coleção ou Obra',p.cg9)
 if(p.groupAuthor252){q.placeholder=p.groupAuthor252;q.addClass('byAuthor128')}
 const base252=filterBase211()
 themeButton30(tools);toggle160(tools,'favGroups160')
 clear175(tools,base252)
 const filters=bar();filters.addClass('p9-filters')
 filterFields252(filters,current252.fields,base252,'co9','favGroups160')
 const out=root.createDiv({cls:'p9-groups'})
 let gridVersion1032=0
 const paint=()=>localScroll24(root,()=>{
 const generation=++gridVersion1032
 out.empty()
 if(waiting360&&!activity360){out.createDiv({text:'Ordenando por Atividade…'});return}
 const cards=rows252.filter(({x,hits,credits})=>
  (!p.groupAuthor252||credits.has(idx177.key(p.groupAuthor252)))&&
  (fits(x,q.value)||hits.some(w=>fits(w,q.value,false,x))))
 // Monte primeiro a área de leitura. Uma busca, outra aba ou um painel fechado invalida o restante.
 const win=out.ownerDocument.defaultView
 const progressive=win?.requestAnimationFrame&&!p.hold24&&!p.seek&&cards.length>32
 let cursor=0
 const appendCards1032=()=>{
 const end=progressive?Math.min(cursor+24,cards.length):cards.length
 for(;cursor<end;cursor++){
 const result700=cards[cursor]
 const {x,hits}=result700
 const vs=!p.groupAuthor252&&!q.value&&!p.theme30?.length?hits:hits.filter(w=>!p.groupAuthor252||authorsOf(x.m.creator).some(a=>idx177.key(a)===idx177.key(p.groupAuthor252))||authorsOf(w.m.creator).some(a=>idx177.key(a)===idx177.key(p.groupAuthor252))).filter(w=>fits(x,q.value)||fits(w,q.value,false,x))
 const trimmed700=vs.length!==result700.vs.length||vs.some(w=>w.root700)
 const summary209=vs.length&&vs.length!==result700.vs.length?collection209({...x.m,total:vs.length,through222:undefined,announced261:undefined,expected261:undefined},vs.map(w=>({m:{...w.m,volume:null}}))):result700.info
 const card=scrollKey24(corner161(out,x).createEl('button',{cls:'p9-group'}),'group',x.f.path);card.onclick=()=>open(x);hoverThemes30(card,x);applyShade206(card,summary209.shade)
const [sym12,tint12]=emblem10(x,vs);card.style.setProperty('--accent12',tint12);card.style.setProperty('--accentSource351',tint12);
 let creditMember=x,updateCredits
 if(x.m.cover||vs.length){
 const pile=card.createDiv({cls:'lift1512 pile164'})
 pile.setAttribute('aria-hidden','true')
 const front=collectionFront1026(this.app,x,result700.vs,vs[0])
 creditMember=front
 cover(pile.createDiv({cls:'ph-art'}),front)
 pile.dataset.artShape270=artShape270(pile.firstElementChild?.dataset.artShape270)
 if(vs.length){
  const onFront=collectionTitle707(card,x,result700.vs,title)
  deck700(this,card,pile,front,vs,false,cover,filterAbort313.signal,stack164,onFront,item=>{creditMember=item;updateCredits?.(item)})
 }
 const avg=collectionStars211(pile,vs)
 if(avg)card.setAttribute('aria-description',avg.label)
 }else{
 const medallion=card.createDiv({cls:'p12-emblem'});const ring=document.createElementNS('http://www.w3.org/2000/svg','svg');
 ring.setAttribute('viewBox','0 0 44 44');ring.setAttribute('aria-hidden','true');ring.setAttribute('class','p13-ring');
 for(const shape of ['M22 3a19 19 0 1 0 .001 0Z','M22 1L43 22L22 43L1 22Z']){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',shape);ring.appendChild(path)}
 medallion.appendChild(ring);icon(medallion,sym12,tint12);
 }
 const head=card.createDiv({cls:'p11-grouphead'});head.createEl('strong',{text:title(x)});
 const count624=head.createEl('small')
 if(!vs.length&&summary209.total)count624.setText(!volumes22(x.m,vs)?count215(summary209.total,true):summary209.total+' vol.')
 const credits676=head.createDiv({cls:'credits676'})
 const pub676=credits676.createEl('span',{cls:'publisher676'}),creator676=credits676.createEl('span',{cls:'creator673'})
 creator676.style.color=G
 const initialCredits=collectionCredit1030(x,result700.vs,creditMember,display674)
 head.classList.toggle('withCreator673',!!(initialCredits.authors.length||initialCredits.publishers.length))
 const changeCredits=creditPair1030(credits676,creator676,pub676,initialCredits)
 updateCredits=item=>{
  const credits=collectionCredit1030(x,result700.vs,item,display674)
  head.classList.toggle('withCreator673',!!(credits.authors.length||credits.publishers.length))
  changeCredits(credits)
 }


const info=card.createDiv({cls:'p11-pair stats209'})
 if(product570(x.m.format)||vs.length&&vs.every(w=>!cultural570(w))){
  const have=vs.filter(w=>w.m.owned).length,ratio=vs.length?have/vs.length:0,color=stockTone572(have,vs.length)
  const gauge=info.createDiv()
  gauge.createEl('span',{text:'Acervo · '+have+' / '+vs.length}).style.color=color
  const fill=gauge.createDiv({cls:'p9-track'}).createDiv()
  fill.style.backgroundColor=color;fill.style.width=100*ratio+'%'
  gauge.createEl('span',{text:collectionPercent210(ratio)}).style.color=color
  continue
 }
 const {total,status,ratio}=summary209
 const gauge=info.createDiv(),color=tone(status)
 gauge.createEl('span',{text:present(status)}).style.color=color
 if(total||vs.length){
  const track=gauge.createDiv({cls:'p9-track'})
  const segments=summary209.barTotal??total
  if(segments>1&&segments<=12)track.style.setProperty('--step12',100/segments+'%')
  if(!segments)track.style.visibility='hidden'
  gauge.createEl('span',{text:collectionPercent210(ratio)}).style.color=color
  const fill=track.createDiv()
  fill.style.width=Math.min(100,100*ratio)+'%'
  fill.style.backgroundColor=color
 }
 }
 if(cursor<cards.length){
  win.requestAnimationFrame(()=>win.setTimeout(()=>{
   if(generation===gridVersion1032&&out.isConnected&&!filterAbort313.signal.aborted)appendCards1032()
  },0))
 }
 }
 appendCards1032()
 if(!cards.length)out.createDiv({text:'Nenhuma coleção encontrada.'})
 });
 q.oninput=()=>{p.cg9=q.value;paint()};paint()
 if(waiting360){
  const ticket=deferScroll24(p)
  activityDates360(works,cached,filterAbort313.signal,this.activityDates360||(this.activityDates360=new Map())).then(values=>{
   if(!filterAbort313.signal.aborted&&out.isConnected){activity360=values;rows252=sorted360();paint()}
  }).catch(console.error).finally(()=>finishLocalScroll24(p,ticket))
 }
 }else if(tab==='Diário'){
 const tools=bar(),q=search9(tools,'Buscar Título ou Obra',p.dq9),type=choose9(tools,'Tipo',['Todos os Tipos','Comentário','Resenha',...Object.values(kinds).slice(2).map(a=>a[2])],p.dt9||'Todos os Tipos',v=>{p.dt9=v;paint()});
 const byFormat=media123(tools,'diary',()=>paint())
 q.placeholder='Buscar no Diário…';
themeButton30(tools);const fav=action(tools,'star','Favoritos',()=>{p.onlyFav=!p.onlyFav;redraw()});if(p.onlyFav)fav.addClass('ph-selected')
 clear175(tools)
 const out=root.createDiv(),owner=p.md,events=notes.map(x=>({x,d:x.m.date,time:x.m.noteTime||''})),scrollTicket=deferScroll24(p);
 let failed=0,ready=false;
 for(const x of works)if(x.m.review?.trim())events.push({x,d:x.m.reviewDay||x.m.date,time:x.m.reviewClock||'',review:true});




 const comment=({x,rec,review,d,time})=>{
 const card=scrollKey24(out.createDiv({cls:'ph-event ph-note-card p14-comment'}),'diary',x.f.path,review?'review':rec.data.id||rec.index),top=card.createDiv({cls:'ph-eventhead'});;gray160(card,x)
 const color=review?Y:mediaTone213(x.m)?.[1]||P;
 card.style.setProperty('--ph-ink',color);icon(top,review?'feather':'message-square',color);
 const heading=review?x.m.reviewTitle:rec.data.heading
 top.createEl('strong',{text:heading||(review?'Resenha':'Comentário')}).style.color=color;
 const meta=top.createDiv({cls:'p11-meta'});
 meta.createEl('span',{text:[heading?(review?'Resenha':'Comentário'):'',time].filter(Boolean).join(' · ')});
 const link=meta.createEl('button',{text:title(x)});link.style.setProperty('--note-tone',color);link.onclick=()=>open(x);
 if(rec?.data.n!=null)meta.createEl('span',{text:'· '+epMark530(rec.data)});

 if(!review&&mark240(x))partnerBadge240(card.createDiv({cls:'corner161'}),mark240(x))
 if(review)corner161(card,x,true);if(review)action(card,'pencil','Editar Resenha',()=>new Review(this,x.f).open());
 else action(card,'pencil','Editar Registro',()=>new Entry(this,'log',x.f,null,rec).open());
 const text=card.createDiv({cls:'ph-comment'});
 diaryText15(card,text,review?x.m.review:rec.text,x.f.path,owner,x.f.path+"#"+(review?"review":rec.data.id||rec.index))
 };
 const paint=()=>localScroll24(root,()=>{
 if(p.md!==owner)return;
 clearFits24();out.empty();
 const rows=byFormat(events).filter(({x,rec,review,body,d,time})=>(!p.onlyFav||!rec&&favorite(x,review))&&(type.value==='Todos os Tipos'||type.value===(review?'Resenha':rec?'Comentário':kinds[x.m.type][2]))&&
 matches30(x.m.type==='work'?x:lookup(x.m.work),q.value)&&matchesText(queryThemes30(q.value).text,title(x),x.m.creator,x.m.format,x.m.category,x.m.volume,x.m.platform,lookup(x.m.work)?.m.title,lookup(x.m.work)?.m.creator,lookup(x.m.collection)?.m.title,...extra22(x.m).map(a=>lookup(a.path)?.m.title),d,stamp(d),time,review?'Resenha':rec?'Comentário':kinds[x.m.type][2],review?x.m.review:rec?rec.text:body,review?x.m.reviewTitle:rec?.data.heading,rec&&mark(rec.data.n,rec.data.total,rec.data.u,rec.data.season)));
 out.addClass('journal611')
 let lastDay=null
 for(const e of rows.slice(0,p.limit)){
 const day=String(e.d||'')
 if(day!==lastDay){
 const t=new Date(day+'T12:00:00')
 const label=day===date()?'Hoje':isNaN(t)?'':t.toLocaleDateString('pt-BR',{weekday:'long'})
 const head=out.createDiv({cls:'day611'})
 head.createEl('strong',{text:label})
 head.createEl('span',{text:isNaN(t)?stamp(day)||'Sem data':t.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})})
 lastDay=day
 }
 const work=e.rec||e.review?e.x:lookup(e.x.m.work)
 if(e.rec||e.review)comment(e);else noteCard(out,e.x,work?.f,true)
 const card=out.lastElementChild
 card.dataset.kind=e.review?'review':e.rec?'comment':e.x.m.type
 const visit=()=>locate(e.x,e.rec,e.review)
 card.tabIndex=0
 card.setAttribute('role','link')
 const caption657=card.querySelector('.ph-eventhead')
 if(caption657){caption657.id='ph-caption657-'+(++labelId657);card.setAttribute('aria-labelledby',caption657.id)}
 card.onclick=ev=>{
 if(ev.defaultPrevented||ev.target.closest('button,a,input,textarea,select,summary,.art611,[contenteditable=true],[role=button]'))return
 const selection=card.ownerDocument.getSelection()
 if(selection&&!selection.isCollapsed&&card.contains(selection.anchorNode))return
 return visit()
 }
 card.onkeydown=ev=>{
 if(ev.target!==card||ev.repeat||ev.key!=='Enter')return
 ev.preventDefault();return visit()
 }
 if(work?.m.type==='work'){
 const art=card.createDiv({cls:'art611'})
 cover(art,work);art.onclick=()=>open(work)
 if(!e.rec&&!e.review)gray160(art,work)
 }
 }

 if(failed)out.createDiv({text:'Fichas sem acesso · '+failed});
 if(!rows.length)out.createDiv({text:ready?'Nenhuma entrada encontrada.':'Lendo comentários…'});
 if(rows.length>p.limit)more254(out,()=>{p.limit+=60;paint()})
 });q.oninput=()=>{p.dq9=q.value;paint()};paint();
 (async()=>{;const ns=events.filter(e=>!e.review);for(let j=0;j<ns.length;j+=8){await yield24();if(owner!==p.md)return;await Promise.all(ns.slice(j,j+8).map(async e=>{try{e.body=splitDoc(await cached(e.x.f)).body}catch{failed++}}))}
 for(let i=0;i<works.length;i+=8){await yield24();
 if(p.md!==owner)return;
 await Promise.all(works.slice(i,i+8).map(async x=>{
 try{for(const rec of history(splitDoc(await cached(x.f)).body))
 if(rec.text.trim())events.push({x,d:rec.date,time:rec.data.time||'',rec})
 }catch{failed++}
 }))
 }
 events.sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||String(b.time).localeCompare(String(a.time))||(b.rec?.index||0)-(a.rec?.index||0));
 if(p.md!==owner)return
 ready=true;paint()
 })().catch(err=>console.error(err)).finally(()=>finishLocalScroll24(p,scrollTicket))
 }else if(tab==='Cronologia'){
 activityStyle252()
 const search=bar(),tools=bar(),mode=p.mode9||'Tudo';search.addClass('timelineSearch361');tools.addClass('p10-right');tools.addClass('p11-tools');
 const start=mode==='Tudo'?null:{value:p.date9||date()},end=mode==='Intervalo'?{value:p.end9||date()}:start;
 const pickRange=()=>{
 const dlg=new Modal(this.app),c=dlg.contentEl;dlg.modalEl.addClass('ph-form-modal');c.addClass('ph-form');dlg.modalEl.addClass('p12-period');dlg.titleEl.setText('Período');
 icon(dlg.titleEl,'calendar-days','currentColor');
 const chips=c.createDiv({cls:'ph-bar p11-chips'}),pair=c.createDiv({cls:'ph-line ph-pair'});
 const a=formField(pair,'De',start?.value||date(),null,'date'),b=formField(pair,'Até',end?.value||date(),null,'date');
 const summary=c.createDiv({cls:'p12-summary'});summary.setAttribute('aria-live','polite');
 const duration=()=>{const days=1+(Date.parse(b.value)-Date.parse(a.value))/86400000;
 summary.setText(!a.value||!b.value?'Selecione as datas':days<1?'Confira a ordem das datas':days===1?'1 dia':days+' dias')};
 a.oninput=b.oninput=duration;duration();
 const apply=(first,last)=>{if((first||last)&&(!first||!last))return new Notice('Escolha as duas datas.');if([first,last].some(d=>d&&(d.length!==10||!validLaunch(d))))return new Notice('Confira as datas e use quatro dígitos para o ano.');if(first&&(!last||first>last))return new Notice('Confira a ordem das datas.');
 Object.assign(p,{mode9:!first?'Tudo':first===last?'Dia':'Intervalo',date9:first,end9:last,limit:this.size});dlg.close();redraw()};
 const today=date(),prev=new Date();prev.setDate(prev.getDate()-6);
const month=formField(c,'Ir para o Mês',(start?.value||date()).slice(0,7),null,'month')
button(c,'Abrir Mês',()=>{if(!/^\d{4}-\d{2}$/.test(month.value)||!validLaunch(month.value))return new Notice('Escolha um mês válido.');const [y,m]=month.value.split('-');apply(month.value+'-01',month.value+'-'+new Date(+y,+m,0).getDate())})
 const week=[prev.getFullYear(),String(prev.getMonth()+1).padStart(2,'0'),String(prev.getDate()).padStart(2,'0')].join('-');
 for(const [label,from] of [['Tudo',''],['Hoje',today],['7 Dias',week],['Este Mês',today.slice(0,8)+'01'],['Este Ano',today.slice(0,4)+'-01-01']])button(chips,label,()=>apply(from,from?today:''),from===(start?.value||'')&&(!from||end?.value===today));
 const foot=c.createDiv({cls:'ph-foot'});button(foot,'Só Este Dia',()=>a.value?apply(a.value,a.value):new Notice('Escolha a data inicial.')).addClass('p11-single');button(foot,'Cancelar',()=>dlg.close());button(foot,'Aplicar',()=>{if(!a.value)return new Notice('Escolha a data inicial.');apply(a.value,b.value)},true);
 dlg.open()
 };
 const periodLabel=!start?'Período':mode==='Dia'?stamp(start.value):stamp(start.value)+' – '+stamp(end.value)
 const q=search9(search,'Buscar na Cronologia',p.timelineQ||'');
 const period=button(search,'',pickRange,!!start)
 period.addClass('p11-period');period.setAttribute('aria-pressed',String(!!start))
 quiet657(period,start?'Período · '+periodLabel:'Período')
 icon(period,'calendar','currentColor')
 const periodText=period.createEl('span',{cls:'periodLabel361',text:periodLabel})
 overflowHint1031(period,periodLabel,periodText)
 if(mode==='Intervalo'&&start){period.addClass('periodRange361');period.createEl('span',{cls:'periodCompact361',text:'Período'})}
 q.oninput=()=>{p.timelineQ=q.value;p.limit=this.size;paint()};






 const filter=choose9(tools,'Eventos',['Todos','Progresso','Avaliação','Comentário','Resenha','Anotações'],p.kind9||'Todos',v=>{p.kind9=v;paint()});
 const byFormat=media123(tools,'timeline',()=>paint());themeButton30(tools);toggle160(tools,'favTimeline160')
 clear175(tools)
 const out=root.createDiv(),events=notes.map(x=>({x,d:x.m.date,time:x.m.noteTime||''}));let ready=false,failed=0;const owner=p.md,scrollTicket=deferScroll24(p);;for(const x of works)if(x.m.review?.trim())events.push({x,d:x.m.reviewDay||x.m.date,time:x.m.reviewClock||'',review:true,body:x.m.review});
 const paint=()=>localScroll24(root,()=>{
 out.empty();if(!ready)return out.createDiv({text:'Lendo o histórico…'});
 if(failed)out.createDiv({text:'Fichas sem acesso · '+failed});
 if(start&&start.value>end.value)return out.createDiv({text:'Ajuste o fim do intervalo para depois do início.'});
const words=norm9(queryThemes30(q.value).text).trim().split(/\s+/);
 const matches=byFormat(events).filter(e=>{
 if(!matches30(e.x.m.type==='work'?e.x:lookup(e.x.m.work),q.value))return false
 if(p.favTimeline160&&!favorite(e.x,e.review)&&!favorite(e.x))return false
 if(!e.d||start&&(e.d<start.value||e.d>end.value))return false
 if(filter.value!=='Todos'&&!({'Progresso':e.rec&&!ratingEvent450(e.rec),'Avaliação':ratingEvent450(e.rec),'Comentário':e.rec&&!ratingEvent450(e.rec)&&e.rec.text?.trim(),'Resenha':e.review,'Anotações':!e.rec&&!e.review}[filter.value]))return false;
 if(!words[0])return true;
 const x=e.x,m=x.m,r=e.rec,linked=lookup(m.work);
 const hay=norm9([title(x),linked?.m.creator,lookup(m.collection)?.m.title,...extra22(m).map(a=>lookup(a.path)?.m.title),m.platform,m.volume,e.review?"Resenha":r?.text?"Comentário":"",e.review?m.reviewTitle:"",m.creator,m.format,m.category,kinds[m.type]?.[2],linked&&title(linked),e.d,stamp(e.d),e.time,e.body,r?.data.heading,r?.text,r?.repeat?'Revisita':'',r&&(ratingEvent450(r)?'Avaliação':eventLabel921(m,r)),r&&mark(r.data.n,r.data.total,r.data.u,r.data.season)].join(' '));
 return words.every(w=>hay.includes(w))});
 const grouped1032=activityDecks1032(matches,lookup,identities240(all))
 let last='',lane;
 for(const event of grouped1032.slice(0,p.limit)){
 const d=event.d
 if(last!==d){
  last=d
  const day=out.createDiv({cls:'p9-day'})
  day.createEl('span',{text:stamp(d)})
  lane=day.createDiv({cls:'updates650'})
 }
 activityDeckCard1032(lane,event,owner,true)
 }
 if(!grouped1032.length)out.createDiv({text:'Nenhum resultado com estes filtros.'});
 if(grouped1032.length>p.limit)more254(out,()=>{p.limit+=60;paint()})
 });
 paint();(async()=>{
 for(const x of works){
 await yield24()
 if(p.md!==owner)return;
 try{const rows=history(splitDoc(await cached(x.f)).body,true);
 if(!rows.length&&!x.m.emptyHistory)rows.push({date:x.m.date,status:x.m.status,data:{}});
 for(const rec of rows)events.push({x,d:rec.date,time:rec.data.time||'',rec})
 }catch{failed++}
 }
 events.sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||b.time.localeCompare(a.time)||(b.rec?.index||0)-(a.rec?.index||0));
 if(p.md!==owner)return
 ready=true;paint()
 const pending=events.filter(e=>!e.rec&&!e.review);
 for(let j=0;j<pending.length;j+=8){await yield24();
 if(p.md!==owner)return;
 await Promise.all(pending.slice(j,j+8).map(async e=>{try{
  e.body=splitDoc(await cached(e.x.f)).body
  const info=activityNotes252.get(e)
  if(p.md===owner&&info?.isConnected)await showTimelinePreview1036(info,e,e.body,owner)
  activityNotes252.delete(e)
 }catch{failed++}}))
 }
 if(p.md!==owner)return
 if(q.value)paint()
 })().catch(err=>console.error(err)).finally(()=>finishLocalScroll24(p,scrollTicket))





 }
 else{
 section3(root,'Sistema');
 const settings=root.createDiv({cls:'ph-settings'});
 const input=formField(settings,'Identidade',this.settings.subtitle??'Arquivo de Ecos');
 input.placeholder='Escreva um subtítulo';input.maxLength=120;
 const store=()=>{this.settings.subtitle=input.value.trim();this.save();redraw()};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();store()}};
 action(settings,'check','Salvar Identidade',store);
 const sort=formField(settings.createDiv({cls:'sort121'}),'Continuar',this.settings.order12||'Recentes',['Recentes','Há mais tempo','A – Z','Por afinidade'])
 master(sort,'select')
 for(const k of ['height','min-height','max-height','font-size','border-radius'])sort.style.removeProperty(k)
 sort.onchange=()=>{this.settings.order12=sort.value;this.save()}
 const opts=bar();opts.addClass('ph-options')
 button(opts,'Diagnóstico',()=>openDiagnostics800())
 button(opts,'Verificar Links',()=>checkLinks831(this))
 button(opts,'Otimizar Armazenamento',()=>storage830(this))
 button(opts,'Exportar Acervo',()=>exportCatalog352(this))
 const tools140=bar();tools140.addClass('ph-options')
 for(const title of ['Verificar Atualizações','Atualizar Catálogo'])button(tools140,title,()=>panel140(this,title))
 button(tools140,'APIs',()=>apiSettings986(this.app))
 button(tools140,'Backup e Recuperação',()=>panel140(this,'Backup e Recuperação'))
 const install=this.app.vault.getMarkdownFiles().filter(f=>/^Phantasmagoria-[0-9.]+-Instalador\.md$/.test(f.path)).sort((a,b)=>b.path.localeCompare(a.path,'en',{numeric:true}))[0];
 if(install)button(bar(),'Instalador',()=>this.openNative(install))
 section3(root,'Preferências');preferences630(this,works,root,groups)
 section3(root,'Temas')
 favoriteThemes314(root,{p,core:this,icon,showPartner:scope240.include,ownerScope:'both'})
 section3(root,'Afinidades');affinitySettings400(root,this,p,works,groups,{durationWorks:(scope240.source||works).filter(x=>x.m.type==='work'),keyOf:idx177.key,...predictionSettings400(this.settings),favoriteAuthorOf:k=>!!favorite({f:{path:'@autor/'+k},m:{type:'ph-author'}})},scope240.include,redraw)

 section3(root,'Documentação · v'+VERSION140);
 const docs=grid()
 docs.addClass('guides240')
 for(const [name,label,detail,ic,col] of [
  ['Guia de uso','Guia de Uso','Estante e Diário','book-open',P],
  ['Verificação','Verificação','Diagnóstico e Backup','list-checks',G],
  ['Changelog','Novidades','Histórico de Versões','clock',Y]
 ]){
  tile(docs,label,detail,ic,col,async()=>{
   const path='Sistema/'+name+'.md',file=this.app.vault.getAbstractFileByPath(path)
   if(file)return this.openNative(file)
   const box=new Modal(this.app),owner=new Component(),source=guides240()[name][1].split('\n').slice(1).join('\n')
   box.titleEl.setText(label)
   box.contentEl.addClass('markdown-rendered')
   owner.load();box.onClose=()=>owner.unload();box.open()
   try{await MarkdownRenderer.render(this.app,source,box.contentEl,path,owner)}
   catch{box.contentEl.setText(source);box.contentEl.style.whiteSpace='pre-wrap'}
  })
 }
 syncSettings800(this,root,openSync800,filterAbort313.signal)
 }
 }
}
// Índice volátil por instância. Escritas, validação do Sync e exportação continuam lendo o disco.
class VaultIndex{
 constructor(core){
  this.core=core
  this.meta=new WeakMap()
  this.docs=new Map()
  this.chars=0
  this.generation=0
  this.rowGeneration1030=0
  this.derivedCache1030=null
  for(const event of ['create','modify','delete','rename']){
   core.registerEvent(core.app.vault.on(event,file=>this.invalidate(file)))
  }
  core.registerEvent(core.app.metadataCache.on('changed',file=>this.invalidate(file)))
  core.registerEvent(core.app.metadataCache.on('resolved',()=>{
   this.meta=new WeakMap()
   this.resetRows()
  }))
 }
 resetRows(){
  this.rowGeneration1030++
  this.snapshot=null
  this.derivedCache1030=null
  this.core.themes330=null
  this.core.tasteCache1030=null
 }
 invalidate(file){
  this.generation++
  this.resetRows()
  if(!file||file.children){
   this.meta=new WeakMap()
   this.docs.clear()
   this.chars=0
   return
  }
  this.meta.delete(file)
  this.drop(file)
 }
 drop(file){
  const prior=this.docs.get(file)
  if(prior){this.chars-=prior.raw.length;this.docs.delete(file)}
 }
 build(){
  if(this.snapshot)return this.snapshot
  const core=this.core
  const all=core.app.vault.getMarkdownFiles().map(f=>{
   const prior=this.meta.get(f),stamp=stampFile821(f)
   const verified=core.sync800?.memory?.get(f.path)?.verified821
   const source=core.app.metadataCache.getFileCache(f)?.frontmatter
   if(!prior||prior.stamp!==stamp||prior.source!==source||prior.verified!==verified||prior.path!==f.path)
    this.meta.set(f,{stamp,source,verified,path:f.path,m:core.rawMeta330(f)})
   return {f,m:{...this.meta.get(f).m}}
  })
  core.themes330=themeContext330(all)
  for(const x of all)resolveThemes330(x.m,core.themes330)
  for(const x of all)x.nested=Object.keys(x.m).filter(k=>x.m[k]&&typeof x.m[k]==='object')
  const rows=all.filter(x=>!x.m.phExample161&&['work','thought','idea','collection','note','quote'].includes(x.m.type))
   .sort((a,b)=>String(b.m.date||'').localeCompare(String(a.m.date||''))||b.f.stat.mtime-a.f.stat.mtime)
  const authors=all.filter(x=>x.f.path.startsWith('Autores/')&&x.m.type==='ph-author'&&x.m.title&&!x.m.phExample161)
  return this.snapshot={all,rows,authors}
 }
 rowsReadOnly(all=false){
  const snapshot=this.build()
  return all?snapshot.all:snapshot.rows
 }
 derived1030(today=date()){
  const include=this.core.settings?.includePartner240===true
  const key=(include?'1':'0')+'|'+today
  if(this.derivedCache1030?.key===key)return this.derivedCache1030.value
  const snapshot=this.build()
  const scope240=partnerScope240(this.core,snapshot.rows)
  const all=scope240.rows.map(x=>{if(x.m.type!=='work'||!series(x.m.format))return x;const status=effectiveSeriesStatus320(x.m,today);return status===x.m.status?x:{...x,m:{...x.m,storedStatus320:x.m.status,status}}})
  const library700=view700(all)
  const editions700=library700.all.filter(x=>x.m.type==='work')
  const works=library700.culture.filter(x=>x.m.type==='work')
  const groups=all.filter(x=>x.m.type==='collection')
  const notes=all.filter(x=>['idea','thought','note','quote'].includes(x.m.type))
  const indexByPath=new Map(library700.all.map(x=>[x.f.path,x]))
  const panelMembers1032=membersForPanel1032(works),sourceMembers1032=membersForPanel1032(scope240.source)
  const records160=snapshot.authors
  const idx177=authors177(records160)
  const {people,states:authorMarks240,hiddenAuthors:missing240,everybody:authors240}=people240(scope240,records160,idx177,works)
  for(const [k,a] of people){
   const data=presets160.get(name177(a.name)==='maruo suehiro'?'suehiro maruo':k)
   if(data&&!a.f)a.m={...data}
   if(a.m?.presetPhoto&&data&&!a.m.portrait)a.m={...a.m,photo:data.photo,photoLabel:data.photoLabel}
  }
  const value={scope240,all,library700,editions700,works,groups,notes,indexByPath,panelMembers1032,sourceMembers1032,records160,idx177,people,authorMarks240,missing240,authors240}
  this.derivedCache1030={key,value}
  return value
 }
 rows(all=false){
  const snapshot=this.build()
  // Os modais podem editar metadados aninhados, inclusive temas herdados por símbolo.
  return (all?snapshot.all:snapshot.rows).map(({f,m,nested})=>{
   const copy={...m}
   for(const k of nested)copy[k]=this.copy(m[k])
   if(m[inherited330])copy[inherited330]=this.copy(m[inherited330])
   return {f,m:copy}
  })
 }
 copy(value){
  if(Array.isArray(value)&&value.every(x=>x===null||typeof x!=='object'))return value.slice()
  if(typeof structuredClone==='function'){
   try{return structuredClone(value)}catch{}
  }
  return clone800(value)
 }
 async diagnostic(f,live){
  const v=this.core.app.vault,stamp=stampFile821(f),path=f.path,generation=this.generation
  const prior=this.docs.get(f)
  if(prior&&prior.stamp===stamp&&prior.path===path&&(!live||prior.live))
   return {raw:prior.raw,body:prior.body,m:this.copy(prior.m)}
  const raw=await (live?v.read(f):v.cachedRead(f))
  const doc=splitDoc(raw)
  // A cache só guarda notas estáveis e pequenas. Uma mudança durante a leitura impede a reinserção.
  if(f.stat&&generation===this.generation&&stamp===stampFile821(f)&&path===f.path&&raw.length<=131072){
   this.drop(f)
   this.docs.set(f,{stamp,path,live,raw,body:doc.body,m:this.copy(doc.m)})
   this.chars+=raw.length
   while(this.chars>4194304||this.docs.size>4096)this.drop(this.docs.keys().next().value)
  }
  return {...doc,raw}
 }
}
function ratingBand531(value){
 const n=rating170(value)
 return n?Math.max(1,Math.round(n*2))/2:0
}
const ratingScale447=[
 [5,'Excepcional','Uma experiência extraordinária, profundamente recompensadora.',affinityBands372[0][2]],
 [4.5,'Excelente','Adorei a experiência, com pouquíssimas ressalvas.',affinityBands372[0][2]],
 [4,'Ótima','Gostei bastante, apesar de alguns aspectos que poderiam ser melhores.',affinityBands372[1][2]],
 [3.5,'Boa','Gostei genuinamente, mas tenho ressalvas relevantes.',affinityBands372[1][2]],
 [3,'Satisfatória','Os aspectos positivos superaram os negativos.',affinityBands372[2][2]],
 [2.5,'Indiferente','Não me conquistou nem me desagradou particularmente.',affinityBands372[2][2]],
 [2,'Fraca','Os aspectos negativos superaram os positivos.',affinityBands372[3][2]],
 [1.5,'Ruim','Pouquíssimos aspectos da experiência me agradaram.',affinityBands372[3][2]],
 [1,'Péssima','Praticamente nada funcionou para mim.','#89898c'],
 [.5,'Detestável','Detestei a experiência. Preferia não ter consumido a obra.','#89898c']
]
function guideStamp917(rows){
 let latest=null
 for(const rec of rows)if(ratingEvent450(rec)&&(!latest||order(rec,latest)<0))latest=rec
 if(latest){const at=ratingStamp450(latest);if(Number.isFinite(at))return at}
}
function ratingExamples447(works,groups=[],partnerPaths=new Set(),stamps=new Map()){
 works=works.filter(cultural570)
 const bins=new Map(ratingScale447.map(([score])=>[score,[]])),composition=compositionIndex352(works,groups),candidates=[]
 const stamp=x=>stamps.get(x.f.path)??([x.m.ratedAt625,x.m.affinityRatedAt312].find(n=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=8640000000000000)||0)
 // Dados históricos podem não registrar a data de avaliação. O término conhecido
 // serve apenas de desempate/fallback; nunca use mtime ou invente datas de consumo.
 const legacy=x=>[x.m.finished,x.m.status==='Concluído'?x.m.date:null,String(x.m.consumedYear||'')].map(dateKey360).find(Boolean)||''
 const seen=new Set()
 for(const row of works){
  if(row.m.type!=='work'||row.m.phExample161||partnerPaths.has(row.f.path)||seen.has(row.f.path))continue
  const score=series(row.m.format)?ratingBand531(row.m.rating):rating170(row.m.rating)
  if(!bins.has(score))continue
  seen.add(row.f.path);candidates.push({row,score,at:stamp(row),legacy:legacy(row),serial:paths222(row.m).filter(path=>composition.get(path)?.mode==='serial')})
 }
 // A primeira capa elegível representa a sequência apenas nesta nota.
 candidates.sort((a,b)=>b.at-a.at||b.legacy.localeCompare(a.legacy)||collator214.compare(displayTitle252(a.row),displayTitle252(b.row))||collator214.compare(a.row.f.path,b.row.f.path))
 const represented=new Map(ratingScale447.map(([score])=>[score,new Set()]))
 for(const item of candidates){
  const selected=bins.get(item.score),used=represented.get(item.score)
  if(selected.length>=3||item.serial.some(path=>used.has(path)))continue
  selected.push(item.row)
  for(const path of item.serial)used.add(path)
 }
 return bins
}
function ratingGuide447(root,works,groups,partnerPaths,title,cover,open,guide=null){
 section3(root,'Guia de Estrelinhas')
 const panel=root.createDiv({cls:'ratingGuide447'})
 const grid=panel.createDiv({cls:'ratingGuideGrid447'})
 grid.setAttribute('role','list')
 const rails=new Map()
 for(const [score,label,description,tone] of ratingScale447){
  const card=grid.createDiv({cls:'ratingTier447'})
  card.setAttribute('role','listitem');card.dataset.rating447=String(score);card.style.setProperty('--ratingTone447',tone)
  const copy=card.createDiv({cls:'ratingCopy448'}),head=copy.createDiv({cls:'ratingHead447'})
  head.createEl('strong',{cls:'ratingNumber447',text:score.toFixed(1)})
  stars(head,score,false,false,true)
  const glyphs=head.querySelector('.ph-stars')
  glyphs?.setAttribute('aria-hidden','true')
  head.createEl('strong',{cls:'ratingLabel447',text:label})
  copy.createEl('div',{cls:'ratingDescription447',text:description})
  // The empty rail keeps the text/header aligned, without placeholder thumbnails.
  const list=card.createDiv({cls:'ratingExamples447'})
  rails.set(score,list)
 }
 const fill=()=>{
 const examples=ratingExamples447(works,groups,partnerPaths,guide?.stamps)
 for(const [score,list] of rails){
  const rows=examples.get(score)
  if(!rows.length)list.setAttribute('aria-hidden','true')
  for(const x of rows){
   const b=list.createEl('button',{cls:'ratingExample447'})
   const name=title(x)
   b.type='button';b.onclick=()=>open(x)
   const art=b.createDiv({cls:'ratingArt447'})
   cover(art,x)
   // Unlike ordinary covers, the guide identifies otherwise unlabeled works by title.
   art.setAttribute('data-theme-tip443',name)
   art.setAttribute('data-theme-tip-kind902','title')
   // Obsidian turns aria-label into a second hover tooltip; use a hidden accessible name.
   quiet657(b,'Abrir '+name)
  }
 }
 }
 if(guide)guide.finish=fill;else fill()
 panel.createEl('style',{text:`
 .ph-home .ratingGuide447{container-type:inline-size;min-width:0;width:100%;box-sizing:border-box;color:var(--text-muted)}
 .ph-home .ratingGuideGrid447{display:grid;grid-template-columns:minmax(0,1fr);gap:19px;padding-block:9px;min-width:0;--ratingCover448:52px;--ratingCoverGap448:7px}
 .ph-home .ratingTier447{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:13px;box-sizing:border-box;min-width:0;min-height:60px;padding:7px 12px;border:1px solid color-mix(in srgb,var(--ratingTone447) 28%,var(--background-modifier-border));border-radius:7px;background:linear-gradient(105deg,color-mix(in srgb,var(--ratingTone447) 8%,transparent),transparent 85%),var(--background-primary);overflow:visible!important}
 .ph-home .ratingTier447{position:relative;isolation:isolate}
 .ph-home .ratingTier447::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;opacity:0;background:linear-gradient(115deg,color-mix(in srgb,var(--ratingTone447) 16%,transparent),#ffffff08 44%,transparent 78%)}
 .ph-home .ratingCopy448{min-width:0;display:grid;gap:4px}
 @media (any-pointer:fine){
 .ph-home .ratingTier447:is(:hover,:focus-within){z-index:2;border-color:color-mix(in srgb,var(--ratingTone447) 62%,var(--background-modifier-border));box-shadow:0 3px 14px -6px color-mix(in srgb,var(--ratingTone447) 46%,transparent),inset 0 1px 0 #ffffff10}
 .ph-home .ratingTier447:is(:hover,:focus-within)::before{opacity:1}
 }
 @media (prefers-reduced-motion:no-preference) and (any-pointer:fine){
 .ph-home .ratingTier447{transition:transform 220ms cubic-bezier(.22,.68,.26,1),border-color 220ms ease,box-shadow 220ms ease}
 .ph-home .ratingTier447::before{transition:opacity 220ms ease}
 .ph-home .ratingTier447:is(:hover,:focus-within){transform:scale(1.012)}
 }
 .ph-home .ratingHead447{--ratingHeadGap4412:6px;--ratingHeadHeight4412:16px;display:flex;align-items:center;gap:var(--ratingHeadGap4412);min-width:0;flex-wrap:wrap;line-height:var(--ratingHeadHeight4412)}
 .ph-home .ratingNumber447{display:inline-flex!important;align-items:center!important;align-self:center!important;min-height:var(--ratingHeadHeight4412);font-size:16px;font-weight:600;line-height:1!important;font-variant-numeric:tabular-nums;color:var(--ratingTone447)!important;flex:none;margin:0!important;padding:0!important}
 .ph-home .ratingHead447>.ph-stars{display:flex!important;align-items:center!important;align-self:center!important;justify-content:center;gap:1px!important;margin:0!important;padding:0!important;flex-wrap:nowrap!important;flex:none;font-size:11px!important;line-height:1!important;height:var(--ratingHeadHeight4412)!important;min-height:var(--ratingHeadHeight4412)!important;background:none!important;transform:none!important}
 .ph-home .ratingHead447>.ph-stars span{font-size:11px!important;line-height:1!important;margin:0!important;padding:0!important;align-self:center!important;flex:none;transform:translateY(.2px)!important}
 .ph-home .ratingLabel447{display:inline-flex!important;align-items:center!important;align-self:center!important;gap:var(--ratingHeadGap4412);font-size:12px;font-weight:600;line-height:1.15!important;min-height:var(--ratingHeadHeight4412);color:var(--ratingTone447)!important;min-width:0;overflow-wrap:anywhere;margin:0!important;padding:0!important;text-align:left}
 .ph-home .ratingLabel447::before{content:"";display:block;width:4px;height:4px;flex:0 0 4px;border-radius:50%;background:currentColor;opacity:.85}
 .ph-home .ratingDescription447{font-size:12px;line-height:1.35;color:color-mix(in srgb,var(--ratingTone447) 86%,var(--text-muted))!important;overflow-wrap:anywhere}
 .ph-home .ratingExamples447{display:flex;justify-content:flex-end;align-items:center;gap:var(--ratingCoverGap448);width:calc(3 * var(--ratingCover448) + 2 * var(--ratingCoverGap448));height:0;min-width:0;overflow:visible;z-index:1}
 .ph-home.ph-home .ratingExamples447>button.ratingExample447{display:flex!important;align-items:center!important;justify-content:center!important;flex:0 0 var(--ratingCover448)!important;position:relative;width:var(--ratingCover448)!important;min-width:var(--ratingCover448)!important;max-width:var(--ratingCover448)!important;min-height:0!important;height:auto!important;max-height:none!important;padding:0!important;margin:0!important;background:none!important;border:0!important;border-radius:4px;box-shadow:none!important;overflow:visible!important}
 .ph-home .ratingExample447>.ratingArt447{width:100%!important;max-width:100%!important;align-self:center;border-radius:4px;box-shadow:0 3px 8px #0009;transition:transform .2s ease,box-shadow .2s ease}
 .ph-home.ph-home .ratingExamples447>button.ratingExample447:focus-visible{outline:1px solid var(--ratingTone447)!important;outline-offset:3px}
 @media (prefers-reduced-motion:no-preference) and (any-pointer:fine){
 .ph-home .ratingExample447>.ratingArt447{transform-origin:50% 54%;rotate:0deg;transition:transform 300ms cubic-bezier(.22,.68,.26,1),rotate 280ms ease,box-shadow 300ms ease!important}
 .ph-home .ratingExample447:is(:hover,:focus-visible){z-index:2}
 .ph-home .ratingExample447:is(:hover,:focus-visible)>.ratingArt447{transform:translateY(-3%) scale(1.075);animation:sway629 680ms ease-in-out -340ms infinite alternate;box-shadow:0 5px 12px #000b}
 }
 @container(max-width:420px){.ph-home .ratingGuideGrid447{--ratingCover448:42px;--ratingCoverGap448:5px;gap:14px;padding-block:5px}.ph-home .ratingTier447{gap:8px;min-height:55px;padding:6px 8px}}
 @container(max-width:300px){.ph-home .ratingGuideGrid447{--ratingCover448:34px;--ratingCoverGap448:4px;gap:10px}.ph-home .ratingTier447{gap:6px;padding:6px}}
 `})
 return panel
}
function section3(root,name){const h=scrollKey24(root.createDiv({cls:'ph-section'}),'section',name);h.createEl('span',{text:name.toLocaleUpperCase('pt-BR')});return h}
function seal(host){
 const ns='http://www.w3.org/2000/svg',make=(tag,attrs)=>{const n=host.ownerDocument.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
 const svg=make('svg',{viewBox:'0 0 80 80',width:64,height:64,fill:'none',stroke:'currentColor','stroke-width':1.4,'stroke-linejoin':'round'});
 for(const d of ['M40 3 45 14 A27 27 0 0 1 66 35 L77 40 66 45 A27 27 0 0 1 45 66 L40 77 35 66 A27 27 0 0 1 14 45 L3 40 14 35 A27 27 0 0 1 35 14 Z','M10 40 Q40 7 70 40 Q40 73 10 40Z M40 10 Q7 40 40 70 Q73 40 40 10Z','M40 22 Q41 38 55 40 Q41 42 40 58 Q39 42 25 40 Q39 38 40 22Z'])svg.appendChild(make('path',{d}));
 svg.appendChild(make('circle',{cx:40,cy:40,r:2.5,fill:'currentColor'}));host.appendChild(svg)
}
const openDrafts=new Set()
function signature(s){let n=0;for(let i=0;i<s.length;i++)n=(n*31+s.charCodeAt(i))|0;return s.length+'-'+n}
function utility618(d){
 const root=d.contentEl
 root.addClass('ph-util618')
 root.createEl('style',{text:`
 .ph-util618{font-size:13px;line-height:1.5;overflow-wrap:anywhere}
 .ph-util618 p{margin:8px 0 12px}
 .ph-util618 small{font-size:12px;color:var(--text-muted)}
 .ph-util618 textarea{border:1px solid var(--background-modifier-border);background:var(--background-primary);border-radius:6px;padding:9px;box-shadow:none;box-sizing:border-box}
 .ph-util618 .ph-foot{flex-wrap:wrap;gap:6px;border-top:1px solid var(--background-modifier-border)}
 .ph-util618 button.pd-control{
 --tone618:#b58af9;display:inline-flex!important;align-items:center;justify-content:center;gap:5px;
 box-sizing:border-box!important;max-width:100%;min-width:0!important;height:auto!important;min-height:29px!important;
 margin:0!important;padding:5px 9px!important;white-space:normal!important;overflow-wrap:anywhere;
 border-radius:6px!important;box-shadow:none!important;font-size:12px!important;font-weight:500!important;line-height:1.4!important;
 color:var(--text-normal)!important;background:transparent!important;border:1px solid var(--background-modifier-border)!important}
 .ph-util618 button.ph-selected{--tone618:#71bba8}
 .ph-util618 button:is(.ph-selected,.test618),
 .ph-util618 button.pd-control:is(:hover,:focus-visible,:active){
 color:var(--tone618)!important;border-color:color-mix(in srgb,var(--tone618) 55%,transparent)!important;
 background:color-mix(in srgb,var(--tone618) 8%,transparent)!important}
 .ph-util618 button.pd-control:is(:hover,:focus-visible,:active){
 border-color:var(--tone618)!important;background:color-mix(in srgb,var(--tone618) 16%,transparent)!important}
 .ph-util618 .diag-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:6px 0 12px}
 .ph-util618 .diag-tools{display:flex;align-items:stretch;gap:6px;margin-left:auto;max-width:100%}
 .ph-util618 .diag-tools:has(.export222){flex-wrap:wrap;justify-content:flex-end}
 @media(max-width:490px){.ph-util618 .diag-tools:has(.export222) button.pd-control{padding-inline:6px!important;font-size:11px!important}}
 .ph-util618 button.pd-control.p9-trash{color:#ea8985!important;border-color:#ea8985!important;padding:0!important;width:29px!important;height:29px!important;flex:none}
 .ph-util618 button.p9-trash svg{width:16px;height:16px}
 .ph-util618 button.pd-control.jump654{width:29px!important;height:29px!important;padding:0!important;flex:none;--tone618:#71bba8}
 .ph-util618 button.jump654 svg{width:15px;height:15px}

 .ph-util618 .diag-alert{display:grid;gap:3px;padding:9px 12px;margin:7px 0;border:1px solid #e5ba603d;border-radius:7px;background:linear-gradient(100deg,#e5ba6010,transparent)}
 .ph-util618 button.diag-alert{--tone618:#e5ba60;display:grid!important;width:100%;justify-content:start;text-align:left;margin:7px 0!important;padding:9px 12px!important;border-color:#e5ba603d!important;background:linear-gradient(100deg,#e5ba6010,transparent)!important}
 .ph-util618 .diag-alert.dates562{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 10px;min-width:0}
 .dates562 .heading562{display:flex;align-items:center;gap:0;grid-column:1/-1;min-width:0}
 .ph-util618 .dates562 .heading562>strong,.ph-util618 .dates562 .heading562>button.pd-control,.ph-util618 .dates562 .heading562>a{margin-left:6px!important}
 .dates562 .heading562 strong{flex:1;line-height:1.35}
 .dates562 .heading562 a{white-space:nowrap;text-decoration:none;flex:none;padding:5px 3px}
 .dates562 .heading562 a:hover{text-decoration:underline}
 .dates562 .change562{min-width:0;overflow-wrap:anywhere;display:grid;gap:2px;line-height:1.4;color:var(--text-muted,#aaa);font-size:11.5px}
 .dates562 .change562 .values562{color:var(--text-normal,#ddd);font-size:12px;font-variant-numeric:tabular-nums}
 .dates562 .choices562{display:grid;grid-auto-flow:column;align-items:center;justify-content:end;gap:6px;min-width:0}
 .dates562 .choices562:empty{display:none}
 .dates562.multiple562 .choices562,.dates562.multiple562 .change562,.dates562 .change562:last-child{grid-column:1/-1}
 .dates562.multiple562 .choices562:not(:empty){display:grid;grid-auto-flow:row;grid-template-columns:repeat(auto-fit,minmax(min(146px,100%),1fr))}
 .ph-util618 .dates562 .choices562 button.pd-control{margin:0!important;max-width:100%;white-space:normal!important;height:auto!important;min-height:29px;line-height:1.25!important;padding:5px 9px!important}
 @container(max-width:465px){
  .ph-util618 .dates562 .change562,.ph-util618 .dates562 .choices562{grid-column:1/-1}
  .ph-util618 .dates562 .choices562{justify-content:stretch}
  .ph-util618 .dates562 .choices562 button.pd-control{min-height:34px!important}
  .ph-util618 .diag-alert.dates562{padding:9px}
 }
 .ph-util618 .diag-alert strong{color:#e5ba60;font-weight:500}
 .ph-util618 .tests618:not(:empty){margin:6px 0;font-size:12px;line-height:1.5;text-align:center;overflow-wrap:anywhere}
 .ph-util618 .score9814{display:flex;justify-content:center;align-items:baseline;gap:6px;color:var(--text-muted)}
 .ph-util618 .score9814 strong{font-weight:600;font-variant-numeric:tabular-nums}
 .tests618 .pass618{color:#80c7b5}.tests618 .fail618{color:#ec8985}
 `})
}
function ask(app,title,text){
 return new Promise(resolve=>{
 const box=new Modal(app);utility618(box);box.titleEl.setText(title);const msg=box.contentEl.createEl('p',{text})
 if(title==='Preencher Campos?'||title==='Resolver em lote?'||title.startsWith('Transferir')||title==='Restaurar vínculos do GitHub?'||title==='Retirar da coleção?')Object.assign(msg.style,{whiteSpace:'pre-line',overflowWrap:'anywhere',maxHeight:'45vh',overflowY:'auto'})
 const foot=box.contentEl.createDiv({cls:'ph-foot'})
 button(foot,'Voltar',()=>box.close());button(foot,'Confirmar',()=>{resolve(true);box.close()},true)
 box.onClose=()=>resolve(false);box.open()
 })
}
function draftPrefix(s){return s?.draftSpace?'phantasmagoria.'+s.draftSpace+'.draft.':'phantasmagoria.draft.'}
function moveDrafts(v,map,settings){
 const prefix=draftPrefix(settings)
 try{
 const store=globalThis.localStorage
 for(const key of Object.keys(store).filter(k=>k.startsWith(prefix))){
 const id=JSON.parse(key.slice(prefix.length));if(id[0]!==v.getName())continue
 const dest=prefix+JSON.stringify([id[0],...id.slice(1).map(map)])
 const from21=store.getItem(key),item=JSON.parse(from21)
 if(item.more?.group)item.more.group=map(item.more.group)
 if(item.more?.artMember273)item.more.artMember273=map(item.more.artMember273)
 if(item.more?.art)item.more.art='[['+map(item.more.art.replace(/^\[\[|\]\]$/g,''))+']]'
 if(dest!==key&&store.getItem(dest)){new Notice('Já existe outro rascunho nesse destino. As duas cópias foram mantidas.');continue}
 const to21=JSON.stringify(item)
 store.setItem(dest,to21);if(dest!==key)store.removeItem(key)
 for(const modal of openDrafts)if(modal.liveKey===key){modal.liveKey=dest;modal.moved21?.(from21,to21)}
 }
 }catch{new Notice('Verifique os rascunhos locais após renomear.')}
}
const folded=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
function matchesText(q,...parts){
 const raw=folded(parts.join(' ')),term=folded(q)
 if(!term)return true
 if(!/\d/.test(term)&&term.split(/\s+/).every(k=>raw.includes(k)))return true
 const hay=' '+brWords(raw)+' ',needle=brWords(term)
 if(!needle||/[^\x00-\x7f]/.test(term.replace(/[–—]/g,'')))return term.split(/\s+/).every(k=>raw.includes(k))
 return needle.split(' ').every(k=>hay.includes(/^\d+$/.test(k)&&k.length<4?' '+k+' ':k))
}
const imageFile=x=>x&&!x.path.startsWith('Sistema/')&&/^(png|jpe?g|webp|gif|avif|svg)$/i.test(x.extension)
function quietField657(el,name){
 el.setAttribute('data-ph-field',name)
 const host=el.closest?.('.ph-home,.modal-content')||el.parentElement
 const label=host.createEl('span',{text:name})
 label.hidden=true;label.style.cssText='display:none!important'
 label.id='ph-field657-'+(++labelId657)
 el.setAttribute('aria-labelledby',label.id)
}
function coverTool(row,title,icon,action,caption=false){
 const b=button(row,'',action)
 setIcon(b,icon);quiet657(b,title)
 if(!caption&&row.classList.contains('v-actions'))b.title=title
 return b
}
function exclusive176(app,file,owner){
 if(!file?.path.startsWith('Anexos/Capas/')||!/^jpe?g$/i.test(file.extension))return false
 const cache=app.metadataCache
 for(const [path,links] of Object.entries(cache.resolvedLinks||{}))if(path!==owner?.path&&links[file.path])return false
 return !app.vault.getMarkdownFiles().some(f=>{
 if(f.path===owner?.path)return false
 const m=cache.getFileCache(f)?.frontmatter
 return [m?.cover,m?.portrait].some(x=>{
 if(!x)return false
 const path=String(x).replace(/^!?\[\[|\]\]$/g,'').split('|')[0]
 return path===file.path||cache.getFirstLinkpathDest(path,f.path)?.path===file.path
 })
 })
}
function coverEditor(modal,form,m,info,portrait=null){
 const v=modal.app.vault,wrap=form.createDiv({cls:'v-cover'}),thumb=panelImage(wrap),side=wrap.createDiv()
 const q=formField(side,portrait?'Retrato':'Capa', ''),status=side.createEl('small'),list=side.createDiv({cls:'v-suggest'})
 const shapeChoice=formField(side,'Forma',artShape270(m.coverShape267),artOptions270)
 const actions=side.createDiv({cls:'v-actions'})
 actions.addClass('artTools520')

 shapeChoice.parentElement.style.cssText='margin:5px 0;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px'
 let shapeExplicit=!!m.coverShape267,placeholderPreview
 const paintShape=()=>{thumb.style.setProperty('aspect-ratio',artRatio270(shapeChoice.value),'important');if(shapeChoice.value==='circle')thumb.style.setProperty('border-radius','50%','important');else thumb.style.removeProperty('border-radius');thumb.style.setProperty('object-fit','cover','important');thumb.style.setProperty('height','auto','important');if(placeholderPreview)thumb.src=placeholderPreview(shapeChoice.value)}
 const info270=()=>({...info(),shape267:shapeChoice.value})
 shapeChoice.onchange=()=>{shapeExplicit=true;paintShape();modal.persist?.()}
 paintShape()
 q.placeholder='Buscar Imagem no Vault…';q.autocomplete='off';vivid155(thumb)
 if(!portrait&&product570(info().format)){thumb.style.setProperty('object-fit','contain','important');thumb.style.setProperty('box-shadow','none','important');thumb.style.setProperty('background','transparent','important')}
 let source,options=[],idx=-1,memberButton,autoButton
 const collection=!!info().collection658
 const members=()=>collection&&modal.file?members22(modal.core.rows(),modal.file.path):[]
 const paintMode=()=>{autoButton?.setAttribute('aria-pressed',String(!state.member&&!state.value));memberButton?.setAttribute('aria-pressed',String(!!state.member))}
 const clear=()=>{list.empty();options=[];idx=-1;q.setAttribute('aria-expanded','false')}
 let pending176,preview176
 const reset176=()=>{if(preview176)URL.revokeObjectURL(preview176);preview176=null;pending176=null}
 const priorClose176=modal.onClose
 modal.onClose=()=>{reset176();priorClose176?.call(modal)}
 const state={value:'',member:'',get cropPending510(){return !!pending176},get shape(){return artShape270(shapeChoice.value)},get shapeExplicit(){return shapeExplicit},setShape(shape,explicit=true){shapeChoice.value=artShape270(shape);shapeExplicit=explicit;paintShape();modal.persist?.()},async commit176(){
 if(!pending176)return
 const {file,path,time,original,out}=pending176
 const check=()=>{if(file.path!==path||v.getAbstractFileByPath(path)!==file||file.stat.mtime!==time||!exclusive176(modal.app,file,modal.file))throw Error('A capa mudou ou está compartilhada. Reabra o recorte.')}
 check()
 await remember(v,file,original)
 const bytes=await (await auto830(v,out,false,false)).arrayBuffer()
 check()
 await v.modifyBinary(file,bytes)
 reset176()
 },set(value,shape,explicit=true){
 reset176();placeholderPreview=null
 if(portrait&&state.ready)portrait.reset();state.member='';state.value=value;source=value&&v.getAbstractFileByPath(value.replace(/^!?\[\[|\]\]$/g,'').split('|')[0])||modal.app.metadataCache?.getFirstLinkpathDest?.(value.replace(/^!?\[\[|\]\]$/g,''),modal.file?.path||'')
 if(!value||!imageFile(source))source=null
 const chosen=shape||(source&&artShapes270.get(source));if(chosen)state.setShape(chosen,explicit)
 thumb.hidden=!source;status.setText(source?source.path:value?'Imagem não encontrada · escolha outra':portrait?'Automático · Iniciais':info().collection658?(info().format==='Anime'?'Automática · Títulos':'Automática · Volumes'):'Automática · Cor da Categoria')
 if(source)thumb.src=v.getResourcePath(source)
 if(source&&modal.persist&&modal.core?.settings){const s=modal.core.settings;s.artRecent=[source.path,...(s.artRecent||[]).filter(p=>p!==source.path)].slice(0,10);modal.core.save()}
 q.value='';q.placeholder=source?.name||'Buscar Imagem no Vault…';clear();paintMode();state.onChange?.(state.value);modal.persist?.()
 },setMember(path,shape,explicit=true){
 const row=members().find(x=>x.f.path===path)
 state.set('',shape||(row&&artShape270(row.m.coverShape267)),explicit)
 if(!row)return
 state.member=path
 const raw=String(row.m.cover||'').replace(/^!?\[\[|\]\]$/g,'').split('|')[0]
 const selected=raw&&(v.getAbstractFileByPath(raw)||modal.app.metadataCache.getFirstLinkpathDest(raw,row.f.path))
 source=imageFile(selected)&&!systemCover271(selected.path)?selected:null
 const cat=mediaCategory213(row.m)||'Outros'
 placeholderPreview=source?null:shape=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(placeholder271(cat,shape,media620[cat]?.[1]||'#d6cebe'))
 thumb.hidden=false;thumb.src=source?v.getResourcePath(source):placeholderPreview(state.shape)
 status.setText('Obra da coleção · '+displayTitle252(row))
 paintMode();modal.persist?.()
 }}
 if(collection&&m.coverMember273)state.setMember(m.coverMember273,artShape270(m.coverShape267),shapeExplicit);else state.set(m.cover||'',undefined,shapeExplicit)
 if(portrait){
 state.ready=true;state.value=source?.path||state.value
 state.preview=url=>{thumb.src=url;thumb.hidden=false;status.setText('Imagem selecionada · Salve a ficha para aplicar.')}
 }
 function show(){
 clear();const text=folded(q.value.replace(/^!?\[\[|\]\]$/g,'').split('|')[0])
 const recent=modal.core?.settings?.artRecent||[];const rank=f=>recent.includes(f.path)?recent.indexOf(f.path):100;const files=v.getFiles().filter(x=>imageFile(x)&&matchesText(text,x.path))
 .sort((a,b)=>Number(folded(b.name).startsWith(text))-Number(folded(a.name).startsWith(text))||rank(a)-rank(b)||b.stat.mtime-a.stat.mtime)
 for(const f of files.slice(0,20)){
 const b=button(list,'',()=>state.set(portrait?f.path:'[['+f.path+']]'));options.push(b)
 const img=panelImage(b);img.loading='lazy';img.src=v.getResourcePath(f);vivid155(img)
 const cap=b.createDiv();cap.createEl('strong',{text:f.name});cap.createEl('small',{text:f.parent?.path||'/'})
 }
 if(!options.length)list.createEl('small',{text:'Nenhuma imagem encontrada. Importe uma abaixo.'})
 q.setAttribute('aria-expanded','true')
 if(q===q.ownerDocument?.activeElement)requestAnimationFrame(()=>{if(q===q.ownerDocument.activeElement)q.scrollIntoView({block:'center'})})
 }
 q.oninput=show;q.onfocus=show;q.onkeydown=e=>{
 if(!['ArrowDown','ArrowUp','Enter','Escape'].includes(e.key)||!list.childElementCount)return
 e.preventDefault();e.stopPropagation()
 if(e.key==='Escape')return clear()
 if(e.key==='Enter')return options[Math.max(idx,0)]?.click()
 idx=Math.max(0,Math.min(options.length-1,idx+(e.key==='ArrowDown'?1:-1)))
 options.forEach((b,i)=>b.setAttribute('aria-selected',i===idx));options[idx]?.scrollIntoView({block:'nearest'})
 }
 wrap.addEventListener?.('focusout',()=>setTimeout(()=>{if(!wrap.contains(wrap.ownerDocument.activeElement))clear()},100))
 const done=portrait?portrait.accept:f=>f&&state.set('[['+f.path+']]',artShapes270.get(f))
 if(m.cover&&!source)coverTool(actions,'Localizar Novamente','folder-search',()=>{q.value=m.cover.replace(/^!?\[\[|\]\]$/g,'').split('/').pop();q.focus();show()})
 autoButton=coverTool(actions,portrait?'Usar Iniciais':'Automática','wand-2',()=>state.set(''))
 if(collection){
  memberButton=coverTool(actions,'Usar Capa de uma Obra da Coleção','images',()=>{
   const rows=members()
   if(!rows.length)return new Notice('Adicione uma obra à coleção primeiro.')
   memberPicker273(modal,rows,state.member,path=>{if(wrap.isConnected)state.setMember(path)})
  })
  memberButton.disabled=!members().length
  memberButton.classList.add('member273')
  paintMode()
 }
 const file=wrap.createEl('input');file.type='file';file.accept='image/jpeg,image/png,image/webp,image/avif';file.hidden=true;file.style.display='none'
 file.onchange=()=>{const f=file.files[0];if(f)crop(modal.app,f,info270(),done);file.value=''}
 coverTool(actions,'Importar','upload',()=>file.click())
 pastePhoto(actions,q,blob=>crop(modal.app,blob,info270(),done))
 const web=coverTool(actions,portrait?'Buscar Retrato':'Buscar Online','globe',()=>online(modal.app,info270(),done),true)
 web.addClass('v-web');const webLabel21=web.createEl('span',{text:portrait?'Buscar Retrato':'Buscar Online'})
 overflowHint1031(web,()=>webLabel21.textContent,webLabel21)
 if(portrait)state.role21=org=>{
  q.parentElement.firstElementChild.setText(org?'Logotipo':'Retrato')
  const label=org?'Buscar Logotipo':'Buscar Retrato'
  webLabel21.setText(label)
  web.querySelector('[hidden]')?.setText(label)
 }

 coverTool(actions,'Recortar','crop',async()=>{try{
 const current=portrait?.original(),apply=portrait?(out,raw)=>portrait.accept(out,raw,portrait.credit()):done
 if(current)return await crop(modal.app,current,info270(),apply)
 if(!source)return new Notice('Escolha uma imagem primeiro.')
 const file=source,src=(portrait||file.path.startsWith('Anexos/Capas/'))&&originalFor(v,file)||file
 const path=file.path,time=file.stat.mtime
 const original=new Blob([await v.readBinary(src)],{type:src.extension==='svg'?'image/svg+xml':'image/'+(src.extension==='jpg'?'jpeg':src.extension)})
 if(original.type==='image/jpeg'&&!info270().seasonArt976&&!portrait&&!state.member&&exclusive176(modal.app,file,modal.file)){
 await crop(modal.app,original,{...info270(),preview150:true,replace176:true},out=>{
 if(source!==file||!wrap.isConnected)return
 reset176();pending176={file,path,time,original,out}
 thumb.src=preview176=URL.createObjectURL(out)
 state.setShape(artShapes270.get(out)||state.shape)
 status.setText('Recorte pronto · Salve a ficha para aplicar.')
 })
 }else await crop(modal.app,original,info270(),apply)
 }catch(e){new Notice(e.message)}})
 return state
}

function mockup261(link){
 let name=String(link||'')
 try{name=decodeURIComponent(name)}catch{}
 return /mock[ _.-]?up|\b3d\b|(?:^|[\W_])(?:lombada|spine|perspectiva|contracapa|back[-_ ]?cover|wraparound|capa[-_ ]?aberta|abert[ao]|packshot|ambientada?|simulacao|3d|lateral|montagem|banner|kit[-_ ]?produto|box[-_ ]?set)(?:[\W_]|$)/i.test(name)
}
async function readCover261(bytes,fn){
 const blob=bytes instanceof Blob?bytes:new Blob([bytes])
 const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[blob.type]
 if(!blob.size||blob.size>20971520)throw Error('Confira o tamanho da capa.')
 if(ext){
  const [w,h]=bounds260(await blob.slice(0,65536).arrayBuffer(),ext)
  if(w*h>24000000)throw Error('Capa acima de 24 megapixels.')
 }
 const img=new Image(),src=URL.createObjectURL(blob)
 let timer
 try{
  img.src=src
  await Promise.race([img.decode(),new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('Leitura da capa interrompida.')),10000)})])
  const w=img.naturalWidth,h=img.naturalHeight
  if(!w||!h||w*h>24000000)throw Error('Confira a resolução da capa.')
  return await fn(img,w,h)
 }finally{clearTimeout(timer);URL.revokeObjectURL(src)}
}
// Observam-se indícios visuais, nunca se presume que uma capa seja frontal pela fonte.
function quality261(link,img,format){
 const w=img.naturalWidth,h=img.naturalHeight,book=!format||unit(format)==='Páginas'
 const rank=Math.min(90,Math.floor(Math.min(w,h)/14))
 const warn=msg=>({warning:msg,score:rank-10000})
 if(mockup261(link))return {...warn('Possível mockup, lombada ou contracapa.'),score:rank-20000}
 if(Math.min(w,h)<128)return warn('Resolução muito baixa para a capa.')
 if(book&&(w/h>.94||w/h<.43))return warn('Proporção incomum. Confira a frente da edição.')
 if(!book)return {warning:'',score:rank}
 const cv=document.createElement('canvas'),W=cv.width=160,H=cv.height=216
 const ctx=cv.getContext('2d')
 ctx.drawImage(img,0,0,W,H)
 const px=ctx.getImageData(0,0,W,H).data
 cv.width=cv.height=1
 const blank=(x,y)=>{
  const i=4*(y*W+x)
  if(px[i+3]<32)return 1
  const dark=Math.min(px[i],px[i+1],px[i+2]),light=Math.max(px[i],px[i+1],px[i+2])
  return dark>237?2:light<18?3:0
 }
 const edge=(length,depth,read)=>{
  let n=0
  for(let d=0;d<depth;d++){
   const count=[0,0,0,0]
   for(let i=0;i<length;i++)count[read(i,d)]++
   if(Math.max(count[1],count[2],count[3])<length*.94)break
   n++
  }
  return n
 }
 const l=edge(H,36,(i,d)=>blank(d,i)),r=edge(H,36,(i,d)=>blank(W-d-1,i))
 const t=edge(W,48,(i,d)=>blank(i,d)),b=edge(W,48,(i,d)=>blank(i,H-d-1))
 if(l+r>=18||t+b>=26||Math.min(l,r)>=6&&Math.min(t,b)>=8)return warn('Possíveis margens externas. Confira o recorte.')
 // Uma inclinação nas bordas superior/inferior costuma indicar foto de produto.
 for(const bottom of [false,true]){
  const depths=[]
  for(let x=36;x<=132;x+=3){
   let n=0
   while(n<46&&[1,2].includes(blank(x,bottom?H-1-n:n)))n++
   depths.push(n)
  }
  // Ajuste da reta no miolo, excluindo lombadas. Medianas toleram o ruído de JPEG.
  const median=arr=>arr.sort((a,b)=>a-b)[Math.floor(arr.length/2)]
  const first=median(depths.slice(0,5)),last=median(depths.slice(-5))
  const slope=(last-first)/(depths.length-5)
  const fit=depths.filter((d,i)=>Math.abs(d-(first+(i-2)*slope))<=1.6).length
  if(Math.abs(last-first)>=4&&fit>=depths.length*.88)return warn('Possível perspectiva. Confira a frente da capa.')
 }
 return {warning:'',score:rank}
}
async function coverWarning261(url,bytes,format){
 if(mockup261(url))return 'Possível mockup, lombada ou contracapa.'
 try{return await readCover261(bytes,img=>quality261(url,img,format).warning)}
 catch{return 'Não foi possível avaliar a frente da capa.'}
}
const selectedArt261=new WeakMap()
function alternatives261(isbn){
 const code=isbnBR(isbn)
 return code?[...(/^978(65|85)/.test(code)?[art250(code)]:[]),'https://covers.openlibrary.org/b/isbn/'+code+'-L.jpg?default=false']:[]
}
async function preferred261(links,m,active=()=>true,lookup=false){
 const candidates=[...new Set(links.filter(Boolean))]
 const more=lookup?alternatives261(m.isbn).filter(k=>!candidates.includes(k)):[]
 let best
 async function examine(link,index){
  if(!active())return
  try{
   const blob=await coverDownload22(link,active)
   if(!blob||!active())return
   const {warning,score}=await readCover261(blob,img=>quality261(link,img,m.format))
   if(!best||score>best.score||score===best.score&&index<best.index)best={link,warning,score,blob,index}
  }catch{}
 }
 // Primeiro a mesma edição. Recorra às capas indexadas pelo ISBN quando necessário.
 candidates.sort((a,b)=>Number(mockup261(a))-Number(mockup261(b)))
 for(let i=0;i<Math.min(6,candidates.length)&&active();i+=2){
  await Promise.all(candidates.slice(i,i+2).map((url,j)=>examine(url,i+j)))
  if(best&&best.score>=58)break
 }
 if((!best||best.score<26)&&active())await Promise.all(more.map((url,j)=>examine(url,j+candidates.length)))
 if(!best||!active())throw Error('Capa indisponível.')
 selectedArt261.set(best.blob,{warning:best.warning,link:best.link})
 return best.blob
}
async function acceptCover261(app,title,blob){
 const warning=selectedArt261.get(blob)?.warning
 if(!warning)return true
 return new Promise(resolve=>{
  const d=new Modal(app),h=d.contentEl,u=URL.createObjectURL(blob)
  utility618(d)
  d.titleEl.setText('Conferir Capa')
  const img=panelImage(h)
  img.alt=title;img.style.cssText='display:block;max-height:38vh;max-width:100%;object-fit:contain;margin:0 auto 10px'
  img.src=u
  h.createEl('strong',{text:title})
  h.createDiv({text:warning+' Se preferir, escolha uma capa depois na ficha.'})
  const foot=h.createDiv({cls:'ph-foot'})
  let use=false
  d.onClose=()=>{URL.revokeObjectURL(u);resolve(use)}
  button(foot,'Depois',()=>d.close())
  button(foot,'Usar Esta Capa',()=>{use=true;d.close()},true)
  d.open()
 })
}
function alpha573(canvas){
 const ctx=canvas.getContext('2d')
 if(!ctx.getImageData)return false
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]<255)return true
 return false
}
// Imagens 8.3 · nunca alterar o formato em um caminho já existente.
const storageCore830=new WeakMap()
const mime830={jpg:'image/jpeg',png:'image/png',webp:'image/webp'}
const ext830=b=>Object.keys(mime830).find(k=>mime830[k]===b.type)
const sum830=async b=>globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''):hash141(new Uint8Array(b))
const pack830=(c,type,q)=>new Promise(ok=>c.toBlob(b=>ok(b?.type===type?b:null),type,q))
function still830(bytes,ext){
 const b=new Uint8Array(bytes),v=new DataView(bytes)
 if(ext==='jpg')return b[0]===255&&b[1]===216
 if(ext==='webp')return v.getUint32(0)===0x52494646&&v.getUint32(8)===0x57454250&&!(v.getUint32(12)===0x56503858&&b[20]&2)
 if(ext!=='png'||v.getUint32(0)!==0x89504e47||b[24]>8)return false
 for(let j=8;j+12<=b.length;j+=12+v.getUint32(j)){
  const k=v.getUint32(j+4)
  if(k===0x6163544c)return false
  if(k===0x49444154)return true
 }
 return false
}
// Comparação em faixas na resolução de saída. Avalia também pequenos trechos de texto e linhas.
async function fidelity830(ctx,blob,w,h,exact,portrait){
 return readCover261(blob,async(img,x,y)=>{
  if(x!==w||y!==h)return false
  const c=document.createElement('canvas')
  c.width=w;c.height=Math.min(h,64)
  try{
   const g=c.getContext('2d',{willReadFrequently:true})
   let sum=0,peak=0
   for(let j=0;j<h;j+=64){
    const n=Math.min(h-j,64)
    g.clearRect(0,0,w,n);g.drawImage(img,0,j,w,n,0,0,w,n)
    const a=ctx.getImageData(0,j,w,n).data,b=g.getImageData(0,0,w,n).data
    let part=0
    for(let i=0;i<a.length;i+=4){
     if(a[i+3]!==b[i+3])return false
     const r=a[i]-b[i],t=a[i+1]-b[i+1],u=a[i+2]-b[i+2]
     if(exact&&(r||t||u))return false
     const l=(r*54+t*183+u*19)/256
     part+=l*l
     if(Math.abs(l)>(portrait?68:42)||Math.max(Math.abs(r),Math.abs(t),Math.abs(u))>(portrait?128:92))return false
    }
    sum+=part;peak=Math.max(peak,part/(n*w))
   }
   return sum/(w*h)<=(portrait?20:10)&&peak<=(portrait?48:22)
  }finally{c.width=c.height=1}
 })
}
let queue830=Promise.resolve()
function encode830(...args){
 const work=queue830.then(()=>convert830(...args))
 queue830=work.then(()=>{},()=>{})
 return work
}
async function convert830(bytes,ext,portrait=false,newFile=false,logo=false){
 if(!mime830[ext]||bytes.byteLength<16384||bytes.byteLength>20971520||!still830(bytes,ext))return
 const [x,y]=bounds260(bytes,ext)
 if(!x||!y||x*y>24000000||Math.max(x,y)>8192)return
 return readCover261(new Blob([bytes],{type:mime830[ext]}),async(img,w,h)=>{
  const scale=Math.min(1,(logo?800:portrait?1000:1600)/Math.max(w,h))
  const W=Math.round(w*scale),H=Math.round(h*scale)
  if(Math.min(W,H)<64)return
  const c=document.createElement('canvas')
  c.width=W;c.height=H
  try{
   const g=c.getContext('2d',{willReadFrequently:true})
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,0,0,W,H)
   const q=portrait?85:90
   for(const k of new Set(newFile?['webp',ext]:[ext])){
    if(logo&&k==='jpg')continue
    let b
    if(k==='webp'){
     if(!logo)b=await pack830(c,'image/webp',q/100)
     if(!b)try{b=await localWebp831(g,W,H,q,logo)}catch{}
    }else b=await pack830(c,mime830[k],q/100)
    if(!b||b.size>=bytes.byteLength*.88)continue
    if(await fidelity830(g,b,W,H,logo||k==='png',portrait))return {bytes:await b.arrayBuffer(),ext:k,width:W,height:H}
   }
  }finally{c.width=c.height=1}
 })
}
// @jsquash/webp 1.5.0 · Jamie Sinclair, Squoosh contributors. Adaptado para carregamento local sem módulos externos.
/*                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [2023] jamsinclair

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

libwebp · Copyright 2010-2024 Google Inc.
License: BSD-3-Clause
 Redistribution and use in source and binary forms, with or without
 modification, are permitted provided that the following conditions are
 met:
 .
   * Redistributions of source code must retain the above copyright
     notice, this list of conditions and the following disclaimer.
 .
   * Redistributions in binary form must reproduce the above copyright
     notice, this list of conditions and the following disclaimer in
     the documentation and/or other materials provided with the
     distribution.
 .
   * Neither the name of Google nor the names of its contributors may
     be used to endorse or promote products derived from this software
     without specific prior written permission.
 .
 THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
 "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
 LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
 A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
 HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
 SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
 LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
 DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
 THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.*/
let webpModule831
async function localWebp831(g,w,h,q,lossless){
 if(!webpModule831){
  let url831='https://localhost/'

var Module = (() => {
  var _scriptDir = url831;

  return (
function(Module = {})  {

var Module=typeof Module!="undefined"?Module:{};var readyPromiseResolve,readyPromiseReject;Module["ready"]=new Promise(function(resolve,reject){readyPromiseResolve=resolve;readyPromiseReject=reject});const isServiceWorker=globalThis.ServiceWorkerGlobalScope!==undefined;const isRunningInCloudFlareWorkers=isServiceWorker&&typeof self!=="undefined"&&globalThis.caches&&globalThis.caches.default!==undefined;const isRunningInNode=typeof process==="object"&&process.release&&process.release.name==="node";if(isRunningInCloudFlareWorkers||isRunningInNode){if(!globalThis.ImageData){globalThis.ImageData=class ImageData{constructor(data,width,height){this.data=data;this.width=width;this.height=height}}}if(url831===undefined){url831="https://localhost"}if(typeof self!=="undefined"&&self.location===undefined){self.location={href:""}}}var moduleOverrides=Object.assign({},Module);var arguments_=[];var thisProgram="./this.program";var quit_=(status,toThrow)=>{throw toThrow};var ENVIRONMENT_IS_WEB=typeof window=="object";var ENVIRONMENT_IS_WORKER=typeof importScripts=="function";var ENVIRONMENT_IS_NODE=typeof process=="object"&&typeof process.versions=="object"&&typeof process.versions.node=="string";var scriptDirectory="";function locateFile(path){if(Module["locateFile"]){return Module["locateFile"](path,scriptDirectory)}return scriptDirectory+path}var read_,readAsync,readBinary,setWindowTitle;if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){if(ENVIRONMENT_IS_WORKER){scriptDirectory=self.location.href}else if(typeof document!="undefined"&&document.currentScript){scriptDirectory=document.currentScript.src}if(_scriptDir){scriptDirectory=_scriptDir}if(scriptDirectory.indexOf("blob:")!==0){scriptDirectory=scriptDirectory.substr(0,scriptDirectory.replace(/[?#].*/,"").lastIndexOf("/")+1)}else{scriptDirectory=""}{read_=url=>{var xhr=new XMLHttpRequest;xhr.open("GET",url,false);xhr.send(null);return xhr.responseText};if(ENVIRONMENT_IS_WORKER){readBinary=url=>{var xhr=new XMLHttpRequest;xhr.open("GET",url,false);xhr.responseType="arraybuffer";xhr.send(null);return new Uint8Array(xhr.response)}}readAsync=(url,onload,onerror)=>{var xhr=new XMLHttpRequest;xhr.open("GET",url,true);xhr.responseType="arraybuffer";xhr.onload=()=>{if(xhr.status==200||xhr.status==0&&xhr.response){onload(xhr.response);return}onerror()};xhr.onerror=onerror;xhr.send(null)}}setWindowTitle=title=>document.title=title}else{}var out=Module["print"]||console.log.bind(console);var err=Module["printErr"]||console.warn.bind(console);Object.assign(Module,moduleOverrides);moduleOverrides=null;if(Module["arguments"])arguments_=Module["arguments"];if(Module["thisProgram"])thisProgram=Module["thisProgram"];if(Module["quit"])quit_=Module["quit"];var wasmBinary;if(Module["wasmBinary"])wasmBinary=Module["wasmBinary"];var noExitRuntime=Module["noExitRuntime"]||true;if(typeof WebAssembly!="object"){abort("no native wasm support detected")}var wasmMemory;var ABORT=false;var EXITSTATUS;function UTF8ArrayToString(heapOrArray,idx,maxBytesToRead){var endIdx=idx+maxBytesToRead;var str="";while(!(idx>=endIdx)){var u0=heapOrArray[idx++];if(!u0)return str;if(!(u0&128)){str+=String.fromCharCode(u0);continue}var u1=heapOrArray[idx++]&63;if((u0&224)==192){str+=String.fromCharCode((u0&31)<<6|u1);continue}var u2=heapOrArray[idx++]&63;if((u0&240)==224){u0=(u0&15)<<12|u1<<6|u2}else{u0=(u0&7)<<18|u1<<12|u2<<6|heapOrArray[idx++]&63}if(u0<65536){str+=String.fromCharCode(u0)}else{var ch=u0-65536;str+=String.fromCharCode(55296|ch>>10,56320|ch&1023)}}return str}function UTF8ToString(ptr,maxBytesToRead){return ptr?UTF8ArrayToString(HEAPU8,ptr,maxBytesToRead):""}function stringToUTF8Array(str,heap,outIdx,maxBytesToWrite){if(!(maxBytesToWrite>0))return 0;var startIdx=outIdx;var endIdx=outIdx+maxBytesToWrite-1;for(var i=0;i<str.length;++i){var u=str.charCodeAt(i);if(u>=55296&&u<=57343){var u1=str.charCodeAt(++i);u=65536+((u&1023)<<10)|u1&1023}if(u<=127){if(outIdx>=endIdx)break;heap[outIdx++]=u}else if(u<=2047){if(outIdx+1>=endIdx)break;heap[outIdx++]=192|u>>6;heap[outIdx++]=128|u&63}else if(u<=65535){if(outIdx+2>=endIdx)break;heap[outIdx++]=224|u>>12;heap[outIdx++]=128|u>>6&63;heap[outIdx++]=128|u&63}else{if(outIdx+3>=endIdx)break;heap[outIdx++]=240|u>>18;heap[outIdx++]=128|u>>12&63;heap[outIdx++]=128|u>>6&63;heap[outIdx++]=128|u&63}}heap[outIdx]=0;return outIdx-startIdx}function stringToUTF8(str,outPtr,maxBytesToWrite){return stringToUTF8Array(str,HEAPU8,outPtr,maxBytesToWrite)}function lengthBytesUTF8(str){var len=0;for(var i=0;i<str.length;++i){var c=str.charCodeAt(i);if(c<=127){len++}else if(c<=2047){len+=2}else if(c>=55296&&c<=57343){len+=4;++i}else{len+=3}}return len}var HEAP8,HEAPU8,HEAP16,HEAPU16,HEAP32,HEAPU32,HEAPF32,HEAPF64;function updateMemoryViews(){var b=wasmMemory.buffer;Module["HEAP8"]=HEAP8=new Int8Array(b);Module["HEAP16"]=HEAP16=new Int16Array(b);Module["HEAP32"]=HEAP32=new Int32Array(b);Module["HEAPU8"]=HEAPU8=new Uint8Array(b);Module["HEAPU16"]=HEAPU16=new Uint16Array(b);Module["HEAPU32"]=HEAPU32=new Uint32Array(b);Module["HEAPF32"]=HEAPF32=new Float32Array(b);Module["HEAPF64"]=HEAPF64=new Float64Array(b)}var wasmTable;var __ATPRERUN__=[];var __ATINIT__=[];var __ATPOSTRUN__=[];var runtimeInitialized=false;function preRun(){if(Module["preRun"]){if(typeof Module["preRun"]=="function")Module["preRun"]=[Module["preRun"]];while(Module["preRun"].length){addOnPreRun(Module["preRun"].shift())}}callRuntimeCallbacks(__ATPRERUN__)}function initRuntime(){runtimeInitialized=true;callRuntimeCallbacks(__ATINIT__)}function postRun(){if(Module["postRun"]){if(typeof Module["postRun"]=="function")Module["postRun"]=[Module["postRun"]];while(Module["postRun"].length){addOnPostRun(Module["postRun"].shift())}}callRuntimeCallbacks(__ATPOSTRUN__)}function addOnPreRun(cb){__ATPRERUN__.unshift(cb)}function addOnInit(cb){__ATINIT__.unshift(cb)}function addOnPostRun(cb){__ATPOSTRUN__.unshift(cb)}var runDependencies=0;var runDependencyWatcher=null;var dependenciesFulfilled=null;function addRunDependency(id){runDependencies++;if(Module["monitorRunDependencies"]){Module["monitorRunDependencies"](runDependencies)}}function removeRunDependency(id){runDependencies--;if(Module["monitorRunDependencies"]){Module["monitorRunDependencies"](runDependencies)}if(runDependencies==0){if(runDependencyWatcher!==null){clearInterval(runDependencyWatcher);runDependencyWatcher=null}if(dependenciesFulfilled){var callback=dependenciesFulfilled;dependenciesFulfilled=null;callback()}}}function abort(what){if(Module["onAbort"]){Module["onAbort"](what)}what="Aborted("+what+")";err(what);ABORT=true;EXITSTATUS=1;what+=". Build with -sASSERTIONS for more info.";var e=new WebAssembly.RuntimeError(what);readyPromiseReject(e);throw e}var dataURIPrefix="data:application/octet-stream;base64,";function isDataURI(filename){return filename.startsWith(dataURIPrefix)}var wasmBinaryFile;if(Module["locateFile"]){wasmBinaryFile="webp_enc.wasm";if(!isDataURI(wasmBinaryFile)){wasmBinaryFile=locateFile(wasmBinaryFile)}}else{wasmBinaryFile=new URL("webp_enc.wasm",url831).href}function getBinary(file){try{if(file==wasmBinaryFile&&wasmBinary){return new Uint8Array(wasmBinary)}if(readBinary){return readBinary(file)}throw"both async and sync fetching of the wasm failed"}catch(err){abort(err)}}function getBinaryPromise(binaryFile){if(!wasmBinary&&(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER)){if(typeof fetch=="function"){return fetch(binaryFile,{credentials:"same-origin"}).then(function(response){if(!response["ok"]){throw"failed to load wasm binary file at '"+binaryFile+"'"}return response["arrayBuffer"]()}).catch(function(){return getBinary(binaryFile)})}}return Promise.resolve().then(function(){return getBinary(binaryFile)})}function instantiateArrayBuffer(binaryFile,imports,receiver){return getBinaryPromise(binaryFile).then(function(binary){return WebAssembly.instantiate(binary,imports)}).then(function(instance){return instance}).then(receiver,function(reason){err("failed to asynchronously prepare wasm: "+reason);abort(reason)})}function instantiateAsync(binary,binaryFile,imports,callback){if(!binary&&typeof WebAssembly.instantiateStreaming=="function"&&!isDataURI(binaryFile)&&typeof fetch=="function"){return fetch(binaryFile,{credentials:"same-origin"}).then(function(response){var result=WebAssembly.instantiateStreaming(response,imports);return result.then(callback,function(reason){err("wasm streaming compile failed: "+reason);err("falling back to ArrayBuffer instantiation");return instantiateArrayBuffer(binaryFile,imports,callback)})})}else{return instantiateArrayBuffer(binaryFile,imports,callback)}}function createWasm(){var info={"a":wasmImports};function receiveInstance(instance,module){var exports=instance.exports;Module["asm"]=exports;wasmMemory=Module["asm"]["x"];updateMemoryViews();wasmTable=Module["asm"]["D"];addOnInit(Module["asm"]["y"]);removeRunDependency("wasm-instantiate");return exports}addRunDependency("wasm-instantiate");function receiveInstantiationResult(result){receiveInstance(result["instance"])}if(Module["instantiateWasm"]){try{return Module["instantiateWasm"](info,receiveInstance)}catch(e){err("Module.instantiateWasm callback failed with error: "+e);readyPromiseReject(e)}}instantiateAsync(wasmBinary,wasmBinaryFile,info,receiveInstantiationResult).catch(readyPromiseReject);return{}}function callRuntimeCallbacks(callbacks){while(callbacks.length>0){callbacks.shift()(Module)}}function ExceptionInfo(excPtr){this.excPtr=excPtr;this.ptr=excPtr-24;this.set_type=function(type){HEAPU32[this.ptr+4>>2]=type};this.get_type=function(){return HEAPU32[this.ptr+4>>2]};this.set_destructor=function(destructor){HEAPU32[this.ptr+8>>2]=destructor};this.get_destructor=function(){return HEAPU32[this.ptr+8>>2]};this.set_refcount=function(refcount){HEAP32[this.ptr>>2]=refcount};this.set_caught=function(caught){caught=caught?1:0;HEAP8[this.ptr+12>>0]=caught};this.get_caught=function(){return HEAP8[this.ptr+12>>0]!=0};this.set_rethrown=function(rethrown){rethrown=rethrown?1:0;HEAP8[this.ptr+13>>0]=rethrown};this.get_rethrown=function(){return HEAP8[this.ptr+13>>0]!=0};this.init=function(type,destructor){this.set_adjusted_ptr(0);this.set_type(type);this.set_destructor(destructor);this.set_refcount(0);this.set_caught(false);this.set_rethrown(false)};this.add_ref=function(){var value=HEAP32[this.ptr>>2];HEAP32[this.ptr>>2]=value+1};this.release_ref=function(){var prev=HEAP32[this.ptr>>2];HEAP32[this.ptr>>2]=prev-1;return prev===1};this.set_adjusted_ptr=function(adjustedPtr){HEAPU32[this.ptr+16>>2]=adjustedPtr};this.get_adjusted_ptr=function(){return HEAPU32[this.ptr+16>>2]};this.get_exception_ptr=function(){var isPointer=___cxa_is_pointer_type(this.get_type());if(isPointer){return HEAPU32[this.excPtr>>2]}var adjusted=this.get_adjusted_ptr();if(adjusted!==0)return adjusted;return this.excPtr}}var exceptionLast=0;var uncaughtExceptionCount=0;function ___cxa_throw(ptr,type,destructor){var info=new ExceptionInfo(ptr);info.init(type,destructor);exceptionLast=ptr;uncaughtExceptionCount++;throw ptr}var structRegistrations={};function runDestructors(destructors){while(destructors.length){var ptr=destructors.pop();var del=destructors.pop();del(ptr)}}function simpleReadValueFromPointer(pointer){return this["fromWireType"](HEAP32[pointer>>2])}var awaitingDependencies={};var registeredTypes={};var typeDependencies={};var char_0=48;var char_9=57;function makeLegalFunctionName(name){if(undefined===name){return"_unknown"}name=name.replace(/[^a-zA-Z0-9_]/g,"$");var f=name.charCodeAt(0);if(f>=char_0&&f<=char_9){return"_"+name}return name}function createNamedFunction(name,body){name=makeLegalFunctionName(name);return{[name]:function(){return body.apply(this,arguments)}}[name]}function extendError(baseErrorType,errorName){var errorClass=createNamedFunction(errorName,function(message){this.name=errorName;this.message=message;var stack=new Error(message).stack;if(stack!==undefined){this.stack=this.toString()+"\n"+stack.replace(/^Error(:[^\n]*)?\n/,"")}});errorClass.prototype=Object.create(baseErrorType.prototype);errorClass.prototype.constructor=errorClass;errorClass.prototype.toString=function(){if(this.message===undefined){return this.name}else{return this.name+": "+this.message}};return errorClass}var InternalError=undefined;function throwInternalError(message){throw new InternalError(message)}function whenDependentTypesAreResolved(myTypes,dependentTypes,getTypeConverters){myTypes.forEach(function(type){typeDependencies[type]=dependentTypes});function onComplete(typeConverters){var myTypeConverters=getTypeConverters(typeConverters);if(myTypeConverters.length!==myTypes.length){throwInternalError("Mismatched type converter count")}for(var i=0;i<myTypes.length;++i){registerType(myTypes[i],myTypeConverters[i])}}var typeConverters=new Array(dependentTypes.length);var unregisteredTypes=[];var registered=0;dependentTypes.forEach((dt,i)=>{if(registeredTypes.hasOwnProperty(dt)){typeConverters[i]=registeredTypes[dt]}else{unregisteredTypes.push(dt);if(!awaitingDependencies.hasOwnProperty(dt)){awaitingDependencies[dt]=[]}awaitingDependencies[dt].push(()=>{typeConverters[i]=registeredTypes[dt];++registered;if(registered===unregisteredTypes.length){onComplete(typeConverters)}})}});if(0===unregisteredTypes.length){onComplete(typeConverters)}}function __embind_finalize_value_object(structType){var reg=structRegistrations[structType];delete structRegistrations[structType];var rawConstructor=reg.rawConstructor;var rawDestructor=reg.rawDestructor;var fieldRecords=reg.fields;var fieldTypes=fieldRecords.map(field=>field.getterReturnType).concat(fieldRecords.map(field=>field.setterArgumentType));whenDependentTypesAreResolved([structType],fieldTypes,fieldTypes=>{var fields={};fieldRecords.forEach((field,i)=>{var fieldName=field.fieldName;var getterReturnType=fieldTypes[i];var getter=field.getter;var getterContext=field.getterContext;var setterArgumentType=fieldTypes[i+fieldRecords.length];var setter=field.setter;var setterContext=field.setterContext;fields[fieldName]={read:ptr=>{return getterReturnType["fromWireType"](getter(getterContext,ptr))},write:(ptr,o)=>{var destructors=[];setter(setterContext,ptr,setterArgumentType["toWireType"](destructors,o));runDestructors(destructors)}}});return[{name:reg.name,"fromWireType":function(ptr){var rv={};for(var i in fields){rv[i]=fields[i].read(ptr)}rawDestructor(ptr);return rv},"toWireType":function(destructors,o){for(var fieldName in fields){if(!(fieldName in o)){throw new TypeError('Missing field:  "'+fieldName+'"')}}var ptr=rawConstructor();for(fieldName in fields){fields[fieldName].write(ptr,o[fieldName])}if(destructors!==null){destructors.push(rawDestructor,ptr)}return ptr},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:rawDestructor}]})}function __embind_register_bigint(primitiveType,name,size,minRange,maxRange){}function getShiftFromSize(size){switch(size){case 1:return 0;case 2:return 1;case 4:return 2;case 8:return 3;default:throw new TypeError("Unknown type size: "+size)}}function embind_init_charCodes(){var codes=new Array(256);for(var i=0;i<256;++i){codes[i]=String.fromCharCode(i)}embind_charCodes=codes}var embind_charCodes=undefined;function readLatin1String(ptr){var ret="";var c=ptr;while(HEAPU8[c]){ret+=embind_charCodes[HEAPU8[c++]]}return ret}var BindingError=undefined;function throwBindingError(message){throw new BindingError(message)}function registerType(rawType,registeredInstance,options={}){if(!("argPackAdvance"in registeredInstance)){throw new TypeError("registerType registeredInstance requires argPackAdvance")}var name=registeredInstance.name;if(!rawType){throwBindingError('type "'+name+'" must have a positive integer typeid pointer')}if(registeredTypes.hasOwnProperty(rawType)){if(options.ignoreDuplicateRegistrations){return}else{throwBindingError("Cannot register type '"+name+"' twice")}}registeredTypes[rawType]=registeredInstance;delete typeDependencies[rawType];if(awaitingDependencies.hasOwnProperty(rawType)){var callbacks=awaitingDependencies[rawType];delete awaitingDependencies[rawType];callbacks.forEach(cb=>cb())}}function __embind_register_bool(rawType,name,size,trueValue,falseValue){var shift=getShiftFromSize(size);name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":function(wt){return!!wt},"toWireType":function(destructors,o){return o?trueValue:falseValue},"argPackAdvance":8,"readValueFromPointer":function(pointer){var heap;if(size===1){heap=HEAP8}else if(size===2){heap=HEAP16}else if(size===4){heap=HEAP32}else{throw new TypeError("Unknown boolean type size: "+name)}return this["fromWireType"](heap[pointer>>shift])},destructorFunction:null})}var emval_free_list=[];var emval_handle_array=[{},{value:undefined},{value:null},{value:true},{value:false}];function __emval_decref(handle){if(handle>4&&0===--emval_handle_array[handle].refcount){emval_handle_array[handle]=undefined;emval_free_list.push(handle)}}function count_emval_handles(){var count=0;for(var i=5;i<emval_handle_array.length;++i){if(emval_handle_array[i]!==undefined){++count}}return count}function get_first_emval(){for(var i=5;i<emval_handle_array.length;++i){if(emval_handle_array[i]!==undefined){return emval_handle_array[i]}}return null}function init_emval(){Module["count_emval_handles"]=count_emval_handles;Module["get_first_emval"]=get_first_emval}var Emval={toValue:handle=>{if(!handle){throwBindingError("Cannot use deleted val. handle = "+handle)}return emval_handle_array[handle].value},toHandle:value=>{switch(value){case undefined:return 1;case null:return 2;case true:return 3;case false:return 4;default:{var handle=emval_free_list.length?emval_free_list.pop():emval_handle_array.length;emval_handle_array[handle]={refcount:1,value:value};return handle}}}};function __embind_register_emval(rawType,name){name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":function(handle){var rv=Emval.toValue(handle);__emval_decref(handle);return rv},"toWireType":function(destructors,value){return Emval.toHandle(value)},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:null})}function ensureOverloadTable(proto,methodName,humanName){if(undefined===proto[methodName].overloadTable){var prevFunc=proto[methodName];proto[methodName]=function(){if(!proto[methodName].overloadTable.hasOwnProperty(arguments.length)){throwBindingError("Function '"+humanName+"' called with an invalid number of arguments ("+arguments.length+") - expects one of ("+proto[methodName].overloadTable+")!")}return proto[methodName].overloadTable[arguments.length].apply(this,arguments)};proto[methodName].overloadTable=[];proto[methodName].overloadTable[prevFunc.argCount]=prevFunc}}function exposePublicSymbol(name,value,numArguments){if(Module.hasOwnProperty(name)){if(undefined===numArguments||undefined!==Module[name].overloadTable&&undefined!==Module[name].overloadTable[numArguments]){throwBindingError("Cannot register public name '"+name+"' twice")}ensureOverloadTable(Module,name,name);if(Module.hasOwnProperty(numArguments)){throwBindingError("Cannot register multiple overloads of a function with the same number of arguments ("+numArguments+")!")}Module[name].overloadTable[numArguments]=value}else{Module[name]=value;if(undefined!==numArguments){Module[name].numArguments=numArguments}}}function enumReadValueFromPointer(name,shift,signed){switch(shift){case 0:return function(pointer){var heap=signed?HEAP8:HEAPU8;return this["fromWireType"](heap[pointer])};case 1:return function(pointer){var heap=signed?HEAP16:HEAPU16;return this["fromWireType"](heap[pointer>>1])};case 2:return function(pointer){var heap=signed?HEAP32:HEAPU32;return this["fromWireType"](heap[pointer>>2])};default:throw new TypeError("Unknown integer type: "+name)}}function __embind_register_enum(rawType,name,size,isSigned){var shift=getShiftFromSize(size);name=readLatin1String(name);function ctor(){}ctor.values={};registerType(rawType,{name:name,constructor:ctor,"fromWireType":function(c){return this.constructor.values[c]},"toWireType":function(destructors,c){return c.value},"argPackAdvance":8,"readValueFromPointer":enumReadValueFromPointer(name,shift,isSigned),destructorFunction:null});exposePublicSymbol(name,ctor)}function getTypeName(type){var ptr=___getTypeName(type);var rv=readLatin1String(ptr);_free(ptr);return rv}function requireRegisteredType(rawType,humanName){var impl=registeredTypes[rawType];if(undefined===impl){throwBindingError(humanName+" has unknown type "+getTypeName(rawType))}return impl}function __embind_register_enum_value(rawEnumType,name,enumValue){var enumType=requireRegisteredType(rawEnumType,"enum");name=readLatin1String(name);var Enum=enumType.constructor;var Value=Object.create(enumType.constructor.prototype,{value:{value:enumValue},constructor:{value:createNamedFunction(enumType.name+"_"+name,function(){})}});Enum.values[enumValue]=Value;Enum[name]=Value}function floatReadValueFromPointer(name,shift){switch(shift){case 2:return function(pointer){return this["fromWireType"](HEAPF32[pointer>>2])};case 3:return function(pointer){return this["fromWireType"](HEAPF64[pointer>>3])};default:throw new TypeError("Unknown float type: "+name)}}function __embind_register_float(rawType,name,size){var shift=getShiftFromSize(size);name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":function(value){return value},"toWireType":function(destructors,value){return value},"argPackAdvance":8,"readValueFromPointer":floatReadValueFromPointer(name,shift),destructorFunction:null})}function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc,isAsync){var argCount=argTypes.length;if(argCount<2){throwBindingError("argTypes array size mismatch! Must at least get return value and 'this' types!")}var isClassMethodFunc=argTypes[1]!==null&&classType!==null;var needsDestructorStack=false;for(var i=1;i<argTypes.length;++i){if(argTypes[i]!==null&&argTypes[i].destructorFunction===undefined){needsDestructorStack=true;break}}var returns=argTypes[0].name!=="void";var expectedArgCount=argCount-2;var argsWired=new Array(expectedArgCount);var invokerFuncArgs=[];var destructors=[];return function(){if(arguments.length!==expectedArgCount){throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+expectedArgCount+" args!")}destructors.length=0;var thisWired;invokerFuncArgs.length=isClassMethodFunc?2:1;invokerFuncArgs[0]=cppTargetFunc;if(isClassMethodFunc){thisWired=argTypes[1]["toWireType"](destructors,this);invokerFuncArgs[1]=thisWired}for(var i=0;i<expectedArgCount;++i){argsWired[i]=argTypes[i+2]["toWireType"](destructors,arguments[i]);invokerFuncArgs.push(argsWired[i])}var rv=cppInvokerFunc.apply(null,invokerFuncArgs);function onDone(rv){if(needsDestructorStack){runDestructors(destructors)}else{for(var i=isClassMethodFunc?1:2;i<argTypes.length;i++){var param=i===1?thisWired:argsWired[i-2];if(argTypes[i].destructorFunction!==null){argTypes[i].destructorFunction(param)}}}if(returns){return argTypes[0]["fromWireType"](rv)}}return onDone(rv)}}function heap32VectorToArray(count,firstElement){var array=[];for(var i=0;i<count;i++){array.push(HEAPU32[firstElement+i*4>>2])}return array}function replacePublicSymbol(name,value,numArguments){if(!Module.hasOwnProperty(name)){throwInternalError("Replacing nonexistant public symbol")}if(undefined!==Module[name].overloadTable&&undefined!==numArguments){Module[name].overloadTable[numArguments]=value}else{Module[name]=value;Module[name].argCount=numArguments}}function dynCallLegacy(sig,ptr,args){var f=Module["dynCall_"+sig];return args&&args.length?f.apply(null,[ptr].concat(args)):f.call(null,ptr)}var wasmTableMirror=[];function getWasmTableEntry(funcPtr){var func=wasmTableMirror[funcPtr];if(!func){if(funcPtr>=wasmTableMirror.length)wasmTableMirror.length=funcPtr+1;wasmTableMirror[funcPtr]=func=wasmTable.get(funcPtr)}return func}function dynCall(sig,ptr,args){if(sig.includes("j")){return dynCallLegacy(sig,ptr,args)}var rtn=getWasmTableEntry(ptr).apply(null,args);return rtn}function getDynCaller(sig,ptr){var argCache=[];return function(){argCache.length=0;Object.assign(argCache,arguments);return dynCall(sig,ptr,argCache)}}function embind__requireFunction(signature,rawFunction){signature=readLatin1String(signature);function makeDynCaller(){if(signature.includes("j")){return getDynCaller(signature,rawFunction)}return getWasmTableEntry(rawFunction)}var fp=makeDynCaller();if(typeof fp!="function"){throwBindingError("unknown function pointer with signature "+signature+": "+rawFunction)}return fp}var UnboundTypeError=undefined;function throwUnboundTypeError(message,types){var unboundTypes=[];var seen={};function visit(type){if(seen[type]){return}if(registeredTypes[type]){return}if(typeDependencies[type]){typeDependencies[type].forEach(visit);return}unboundTypes.push(type);seen[type]=true}types.forEach(visit);throw new UnboundTypeError(message+": "+unboundTypes.map(getTypeName).join([", "]))}function __embind_register_function(name,argCount,rawArgTypesAddr,signature,rawInvoker,fn,isAsync){var argTypes=heap32VectorToArray(argCount,rawArgTypesAddr);name=readLatin1String(name);rawInvoker=embind__requireFunction(signature,rawInvoker);exposePublicSymbol(name,function(){throwUnboundTypeError("Cannot call "+name+" due to unbound types",argTypes)},argCount-1);whenDependentTypesAreResolved([],argTypes,function(argTypes){var invokerArgsArray=[argTypes[0],null].concat(argTypes.slice(1));replacePublicSymbol(name,craftInvokerFunction(name,invokerArgsArray,null,rawInvoker,fn,isAsync),argCount-1);return[]})}function integerReadValueFromPointer(name,shift,signed){switch(shift){case 0:return signed?function readS8FromPointer(pointer){return HEAP8[pointer]}:function readU8FromPointer(pointer){return HEAPU8[pointer]};case 1:return signed?function readS16FromPointer(pointer){return HEAP16[pointer>>1]}:function readU16FromPointer(pointer){return HEAPU16[pointer>>1]};case 2:return signed?function readS32FromPointer(pointer){return HEAP32[pointer>>2]}:function readU32FromPointer(pointer){return HEAPU32[pointer>>2]};default:throw new TypeError("Unknown integer type: "+name)}}function __embind_register_integer(primitiveType,name,size,minRange,maxRange){name=readLatin1String(name);if(maxRange===-1){maxRange=4294967295}var shift=getShiftFromSize(size);var fromWireType=value=>value;if(minRange===0){var bitshift=32-8*size;fromWireType=value=>value<<bitshift>>>bitshift}var isUnsignedType=name.includes("unsigned");var checkAssertions=(value,toTypeName)=>{};var toWireType;if(isUnsignedType){toWireType=function(destructors,value){checkAssertions(value,this.name);return value>>>0}}else{toWireType=function(destructors,value){checkAssertions(value,this.name);return value}}registerType(primitiveType,{name:name,"fromWireType":fromWireType,"toWireType":toWireType,"argPackAdvance":8,"readValueFromPointer":integerReadValueFromPointer(name,shift,minRange!==0),destructorFunction:null})}function __embind_register_memory_view(rawType,dataTypeIndex,name){var typeMapping=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array];var TA=typeMapping[dataTypeIndex];function decodeMemoryView(handle){handle=handle>>2;var heap=HEAPU32;var size=heap[handle];var data=heap[handle+1];return new TA(heap.buffer,data,size)}name=readLatin1String(name);registerType(rawType,{name:name,"fromWireType":decodeMemoryView,"argPackAdvance":8,"readValueFromPointer":decodeMemoryView},{ignoreDuplicateRegistrations:true})}function __embind_register_std_string(rawType,name){name=readLatin1String(name);var stdStringIsUTF8=name==="std::string";registerType(rawType,{name:name,"fromWireType":function(value){var length=HEAPU32[value>>2];var payload=value+4;var str;if(stdStringIsUTF8){var decodeStartPtr=payload;for(var i=0;i<=length;++i){var currentBytePtr=payload+i;if(i==length||HEAPU8[currentBytePtr]==0){var maxRead=currentBytePtr-decodeStartPtr;var stringSegment=UTF8ToString(decodeStartPtr,maxRead);if(str===undefined){str=stringSegment}else{str+=String.fromCharCode(0);str+=stringSegment}decodeStartPtr=currentBytePtr+1}}}else{var a=new Array(length);for(var i=0;i<length;++i){a[i]=String.fromCharCode(HEAPU8[payload+i])}str=a.join("")}_free(value);return str},"toWireType":function(destructors,value){if(value instanceof ArrayBuffer){value=new Uint8Array(value)}var length;var valueIsOfTypeString=typeof value=="string";if(!(valueIsOfTypeString||value instanceof Uint8Array||value instanceof Uint8ClampedArray||value instanceof Int8Array)){throwBindingError("Cannot pass non-string to std::string")}if(stdStringIsUTF8&&valueIsOfTypeString){length=lengthBytesUTF8(value)}else{length=value.length}var base=_malloc(4+length+1);var ptr=base+4;HEAPU32[base>>2]=length;if(stdStringIsUTF8&&valueIsOfTypeString){stringToUTF8(value,ptr,length+1)}else{if(valueIsOfTypeString){for(var i=0;i<length;++i){var charCode=value.charCodeAt(i);if(charCode>255){_free(ptr);throwBindingError("String has UTF-16 code units that do not fit in 8 bits")}HEAPU8[ptr+i]=charCode}}else{for(var i=0;i<length;++i){HEAPU8[ptr+i]=value[i]}}}if(destructors!==null){destructors.push(_free,base)}return base},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:function(ptr){_free(ptr)}})}function UTF16ToString(ptr,maxBytesToRead){var str="";for(var i=0;!(i>=maxBytesToRead/2);++i){var codeUnit=HEAP16[ptr+i*2>>1];if(codeUnit==0)break;str+=String.fromCharCode(codeUnit)}return str}function stringToUTF16(str,outPtr,maxBytesToWrite){if(maxBytesToWrite===undefined){maxBytesToWrite=2147483647}if(maxBytesToWrite<2)return 0;maxBytesToWrite-=2;var startPtr=outPtr;var numCharsToWrite=maxBytesToWrite<str.length*2?maxBytesToWrite/2:str.length;for(var i=0;i<numCharsToWrite;++i){var codeUnit=str.charCodeAt(i);HEAP16[outPtr>>1]=codeUnit;outPtr+=2}HEAP16[outPtr>>1]=0;return outPtr-startPtr}function lengthBytesUTF16(str){return str.length*2}function UTF32ToString(ptr,maxBytesToRead){var i=0;var str="";while(!(i>=maxBytesToRead/4)){var utf32=HEAP32[ptr+i*4>>2];if(utf32==0)break;++i;if(utf32>=65536){var ch=utf32-65536;str+=String.fromCharCode(55296|ch>>10,56320|ch&1023)}else{str+=String.fromCharCode(utf32)}}return str}function stringToUTF32(str,outPtr,maxBytesToWrite){if(maxBytesToWrite===undefined){maxBytesToWrite=2147483647}if(maxBytesToWrite<4)return 0;var startPtr=outPtr;var endPtr=startPtr+maxBytesToWrite-4;for(var i=0;i<str.length;++i){var codeUnit=str.charCodeAt(i);if(codeUnit>=55296&&codeUnit<=57343){var trailSurrogate=str.charCodeAt(++i);codeUnit=65536+((codeUnit&1023)<<10)|trailSurrogate&1023}HEAP32[outPtr>>2]=codeUnit;outPtr+=4;if(outPtr+4>endPtr)break}HEAP32[outPtr>>2]=0;return outPtr-startPtr}function lengthBytesUTF32(str){var len=0;for(var i=0;i<str.length;++i){var codeUnit=str.charCodeAt(i);if(codeUnit>=55296&&codeUnit<=57343)++i;len+=4}return len}function __embind_register_std_wstring(rawType,charSize,name){name=readLatin1String(name);var decodeString,encodeString,getHeap,lengthBytesUTF,shift;if(charSize===2){decodeString=UTF16ToString;encodeString=stringToUTF16;lengthBytesUTF=lengthBytesUTF16;getHeap=()=>HEAPU16;shift=1}else if(charSize===4){decodeString=UTF32ToString;encodeString=stringToUTF32;lengthBytesUTF=lengthBytesUTF32;getHeap=()=>HEAPU32;shift=2}registerType(rawType,{name:name,"fromWireType":function(value){var length=HEAPU32[value>>2];var HEAP=getHeap();var str;var decodeStartPtr=value+4;for(var i=0;i<=length;++i){var currentBytePtr=value+4+i*charSize;if(i==length||HEAP[currentBytePtr>>shift]==0){var maxReadBytes=currentBytePtr-decodeStartPtr;var stringSegment=decodeString(decodeStartPtr,maxReadBytes);if(str===undefined){str=stringSegment}else{str+=String.fromCharCode(0);str+=stringSegment}decodeStartPtr=currentBytePtr+charSize}}_free(value);return str},"toWireType":function(destructors,value){if(!(typeof value=="string")){throwBindingError("Cannot pass non-string to C++ string type "+name)}var length=lengthBytesUTF(value);var ptr=_malloc(4+length+charSize);HEAPU32[ptr>>2]=length>>shift;encodeString(value,ptr+4,length+charSize);if(destructors!==null){destructors.push(_free,ptr)}return ptr},"argPackAdvance":8,"readValueFromPointer":simpleReadValueFromPointer,destructorFunction:function(ptr){_free(ptr)}})}function __embind_register_value_object(rawType,name,constructorSignature,rawConstructor,destructorSignature,rawDestructor){structRegistrations[rawType]={name:readLatin1String(name),rawConstructor:embind__requireFunction(constructorSignature,rawConstructor),rawDestructor:embind__requireFunction(destructorSignature,rawDestructor),fields:[]}}function __embind_register_value_object_field(structType,fieldName,getterReturnType,getterSignature,getter,getterContext,setterArgumentType,setterSignature,setter,setterContext){structRegistrations[structType].fields.push({fieldName:readLatin1String(fieldName),getterReturnType:getterReturnType,getter:embind__requireFunction(getterSignature,getter),getterContext:getterContext,setterArgumentType:setterArgumentType,setter:embind__requireFunction(setterSignature,setter),setterContext:setterContext})}function __embind_register_void(rawType,name){name=readLatin1String(name);registerType(rawType,{isVoid:true,name:name,"argPackAdvance":0,"fromWireType":function(){return undefined},"toWireType":function(destructors,o){return undefined}})}var emval_symbols={};function getStringOrSymbol(address){var symbol=emval_symbols[address];if(symbol===undefined){return readLatin1String(address)}return symbol}function emval_get_global(){if(typeof globalThis=="object"){return globalThis}function testGlobal(obj){obj["$$$embind_global$$$"]=obj;var success=typeof $$$embind_global$$$=="object"&&obj["$$$embind_global$$$"]==obj;if(!success){delete obj["$$$embind_global$$$"]}return success}if(typeof $$$embind_global$$$=="object"){return $$$embind_global$$$}if(typeof global=="object"&&testGlobal(global)){$$$embind_global$$$=global}else if(typeof self=="object"&&testGlobal(self)){$$$embind_global$$$=self}if(typeof $$$embind_global$$$=="object"){return $$$embind_global$$$}throw Error("unable to get global object.")}function __emval_get_global(name){if(name===0){return Emval.toHandle(emval_get_global())}else{name=getStringOrSymbol(name);return Emval.toHandle(emval_get_global()[name])}}function __emval_incref(handle){if(handle>4){emval_handle_array[handle].refcount+=1}}function craftEmvalAllocator(argCount){var argsList=new Array(argCount+1);return function(constructor,argTypes,args){argsList[0]=constructor;for(var i=0;i<argCount;++i){var argType=requireRegisteredType(HEAPU32[argTypes+i*4>>2],"parameter "+i);argsList[i+1]=argType["readValueFromPointer"](args);args+=argType["argPackAdvance"]}var obj=new(constructor.bind.apply(constructor,argsList));return Emval.toHandle(obj)}}var emval_newers={};function __emval_new(handle,argCount,argTypes,args){handle=Emval.toValue(handle);var newer=emval_newers[argCount];if(!newer){newer=craftEmvalAllocator(argCount);emval_newers[argCount]=newer}return newer(handle,argTypes,args)}function _abort(){abort("")}function _emscripten_memcpy_big(dest,src,num){HEAPU8.copyWithin(dest,src,src+num)}function getHeapMax(){return 2147483648}function emscripten_realloc_buffer(size){var b=wasmMemory.buffer;try{wasmMemory.grow(size-b.byteLength+65535>>>16);updateMemoryViews();return 1}catch(e){}}function _emscripten_resize_heap(requestedSize){var oldSize=HEAPU8.length;requestedSize=requestedSize>>>0;var maxHeapSize=getHeapMax();if(requestedSize>maxHeapSize){return false}let alignUp=(x,multiple)=>x+(multiple-x%multiple)%multiple;for(var cutDown=1;cutDown<=4;cutDown*=2){var overGrownHeapSize=oldSize*(1+.2/cutDown);overGrownHeapSize=Math.min(overGrownHeapSize,requestedSize+100663296);var newSize=Math.min(maxHeapSize,alignUp(Math.max(requestedSize,overGrownHeapSize),65536));var replacement=emscripten_realloc_buffer(newSize);if(replacement){return true}}return false}InternalError=Module["InternalError"]=extendError(Error,"InternalError");embind_init_charCodes();BindingError=Module["BindingError"]=extendError(Error,"BindingError");init_emval();UnboundTypeError=Module["UnboundTypeError"]=extendError(Error,"UnboundTypeError");var wasmImports={"k":___cxa_throw,"m":__embind_finalize_value_object,"o":__embind_register_bigint,"t":__embind_register_bool,"s":__embind_register_emval,"q":__embind_register_enum,"d":__embind_register_enum_value,"h":__embind_register_float,"f":__embind_register_function,"c":__embind_register_integer,"b":__embind_register_memory_view,"i":__embind_register_std_string,"e":__embind_register_std_wstring,"n":__embind_register_value_object,"a":__embind_register_value_object_field,"u":__embind_register_void,"j":__emval_decref,"w":__emval_get_global,"l":__emval_incref,"v":__emval_new,"g":_abort,"r":_emscripten_memcpy_big,"p":_emscripten_resize_heap};var asm=createWasm();var ___wasm_call_ctors=function(){return(___wasm_call_ctors=Module["asm"]["y"]).apply(null,arguments)};var _malloc=function(){return(_malloc=Module["asm"]["z"]).apply(null,arguments)};var _free=function(){return(_free=Module["asm"]["A"]).apply(null,arguments)};var ___getTypeName=Module["___getTypeName"]=function(){return(___getTypeName=Module["___getTypeName"]=Module["asm"]["B"]).apply(null,arguments)};var __embind_initialize_bindings=Module["__embind_initialize_bindings"]=function(){return(__embind_initialize_bindings=Module["__embind_initialize_bindings"]=Module["asm"]["C"]).apply(null,arguments)};var ___errno_location=function(){return(___errno_location=Module["asm"]["__errno_location"]).apply(null,arguments)};var ___cxa_is_pointer_type=function(){return(___cxa_is_pointer_type=Module["asm"]["E"]).apply(null,arguments)};var calledRun;dependenciesFulfilled=function runCaller(){if(!calledRun)run();if(!calledRun)dependenciesFulfilled=runCaller};function run(){if(runDependencies>0){return}preRun();if(runDependencies>0){return}function doRun(){if(calledRun)return;calledRun=true;Module["calledRun"]=true;if(ABORT)return;initRuntime();readyPromiseResolve(Module);if(Module["onRuntimeInitialized"])Module["onRuntimeInitialized"]();postRun()}if(Module["setStatus"]){Module["setStatus"]("Running...");setTimeout(function(){setTimeout(function(){Module["setStatus"]("")},1);doRun()},1)}else{doRun()}}if(Module["preInit"]){if(typeof Module["preInit"]=="function")Module["preInit"]=[Module["preInit"]];while(Module["preInit"].length>0){Module["preInit"].pop()()}}run();


  return Module.ready
}

);
})();

  webpModule831=Module({wasmBinary:Uint8Array.from(atob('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AAIgAS0AAmsiAiACbGogAC0AAyABLQADayICIAJsaiAALQAEIAEtAARrIgIgAmxqIAAtAAUgAS0ABWsiAiACbGogAC0ABiABLQAGayICIAJsaiAALQAHIAEtAAdrIgIgAmxqIAAtAAggAS0ACGsiAiACbGogAC0ACSABLQAJayICIAJsaiAALQAKIAEtAAprIgIgAmxqIAAtAAsgAS0AC2siAiACbGogAC0ADCABLQAMayICIAJsaiAALQANIAEtAA1rIgIgAmxqIAAtAA4gAS0ADmsiAiACbGogAC0ADyABLQAPayICIAJsaiECIAFBIGohASAAQSBqIQAgA0EBaiIDQRBHDQALIAILXQEDf0EEIQICfyAAIAFyQQNxRQRAQQAgACgCACABKAIARg0BGgsCQANAIAAtAAAiAyABLQAAIgRHDQEgAUEBaiEBIABBAWohACACQQFrIgINAAtBAA8LIAMgBGsLC7cCAQJ/A0AgAiAALQAAIAEtAABrIgIgAmxqIAAtAAEgAS0AAWsiAiACbGogAC0AAiABLQACayICIAJsaiAALQADIAEtAANrIgIgAmxqIAAtAAQgAS0ABGsiAiACbGogAC0ABSABLQAFayICIAJsaiAALQAGIAEtAAZrIgIgAmxqIAAtAAcgAS0AB2siAiACbGogAC0ACCABLQAIayICIAJsaiAALQAJIAEtAAlrIgIgAmxqIAAtAAogAS0ACmsiAiACbGogAC0ACyABLQALayICIAJsaiAALQAMIAEtAAxrIgIgAmxqIAAtAA0gAS0ADWsiAiACbGogAC0ADiABLQAOayICIAJsaiAALQAPIAEtAA9rIgIgAmxqIQIgAUEgaiEBIABBIGohACADQQFqIgNBCEcNAAsgAgvKCgIHfhV/IwBBwAFrIhAkAEF/QQAgBBshEyAAQdgaaiIAIARBwAFsakGkjwFqIRwgACAEQYgCbGpBBGoiHSAERSIVQZCIAmotAABBIWxqIANBC2xqLQAAIRQgBS8BAiIAIABsQQJ2IQ8gEEEgaiEOQQ8hAAJAA0AgASAAQfCtAWotAABBAXRqLgEAIhEgEWwgD0sNASAAIBVLIREgAEEBayEAIBENAAsgEyEACyAcIBVBDGxqIANBAnRqKAIAIRMgBqwhCSADRQRAIBRB/wFzQQF0QZCEAmozAQAgCX4hCAsgFEEBdEGQhAJqMwEAIQogECATNgIYIBAgCDcDECAQIBM2AgggECAINwMAQX8hD0F/IRZBfyETIAAgAEEPSGoiISAVTgRAIAkgCn4hCiAQIQAgFSEGA0AgDiERIAAhDiAFIAYiA0HwrQFqLQAAQQF0IhhqIgAvAQAhHiAALwEgIRogAC8BwAEhFCABIBhqLgEAIRIgEUL/////////PzcDACARIBwgA0EBaiIGQQxsaiIiQQIgGiAUIBIgEkEfdSIAcyAAa2oiG2wiAEERdiIZIBlBAk8bIhRBAnRqKAIANgIIIBtBAXQhHyAYQYCuAWohICASQYCAAnFBD3YhGCADQZGIAmotAAAhGgJAQf8PIBkgGUH/D08bIhdB/w8gAEGAgARqQRF2IgAgAEH/D08bIhtLDQBBwwAgGSAZQcMATxtBAXQiACAOKAIYajMBACEIIA4oAgggAGozAQAhCyAOKQMQIQcgDikDACEMIBBBQGsgA0EDdGoiACAXOwECIAAgGDoAASAAIAcgIC8BACAXIB5sIgAgH2sgAGxsrEIIhiINfCAIIBdBAXRBoK4BajMBACIHfCAJfnwiCEL/////////PyAMIA18IAcgC3wgCX58IgcgB0L/////////P1kbIgdTIgA6AAAgESAIIAcgABsiBzcDACAXRQ0AQgAhCCADQQ5NBH4gHSAaQSFsaiAUQQtsai0AAEEBdEGQhAJqMwEABUIACyAJfiAHfCIHIApZDQBBACEWIAchCiADIQ8gACETCyARQv////////8/NwMQIBEgIkECIBdBAWoiEiASQQJOGyIUQQJ0aigCADYCGAJAIBcgG08NAEHDACASIBJBwwBOG0EBdCIAIA4oAhhqMwEAIQggDigCCCAAajMBACELIA4pAxAhByAOKQMAIQwgEEFAayADQQN0aiIAIBI7AQYgACAYOgAFIAAgByAgLwEAIBIgHmwiACAfayAAbGysQgiGIg18IAggEkEBdEGgrgFqMwEAIgd8IAl+fCIIQv////////8/IAwgDXwgByALfCAJfnwiByAHQv////////8/WRsiB1MiADoABCARIAggByAAGyIHNwMQQgAhCCADQQ5NBH4gHSAaQSFsaiAUQQtsai0AAEEBdEGQhAJqMwEABUIACyAJfiAHfCIHIApZDQBBASEWIAchCiADIQ8gACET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IAcgAiAFai0AAEECdGoiASABKAIAQQFqNgIAIAcgBSACQQFyai0AAEECdGoiASABKAIAQQFqNgIAIAcgBSACQQJyai0AAEECdGoiASABKAIAQQFqNgIAIAcgBSACQQNyai0AAEECdGoiASABKAIAQQFqNgIAIAJBBGoiAiADRw0ACwsgEEEDcSIDBEADQCAHIAIgBWotAABBAnRqIgEgASgCAEEBajYCACACQQFqIQIgAEEBaiIAIANHDQALCyAHKAIEQQF0IQIgBygCOCEDIAcoAjAhBSAHKAIsIQYgBygCKCELIAcoAiQhCiAHKAIgIQwgBygCHCESIAcoAhghDSAHKAIUIQggBygCECEPIAcoAgwhCSAHKAIIIQEgBygCNAshACAHQgA3A0AgByACNgJIIAcgASACakEBdCIBNgJMIAcgASAJakEBdCIBNgJQIAcgASAPakEBdCIBNgJUIAcgASAIakEBdCIBNgJYIAcgASANakEBdCIBNgJcIAcgASASakEBdCIBNgJgIAcgASAMakEBdCIBNgJkIAcgASAKakEBdCIBNgJoIAcgASALakEBdCIBNgJsIAcgASAGakEBdCIBNgJwIAcgASAFakEBdCIBNgJ0IAcgACABakEBdCIANgJ4IAcgACADakEBdDYCfCAQQQBKBEAgBCgCCCENIAQoAgQhCEEAIQoDQCAHQUBrIAggCmotAAAiDEECdGoiACAAKAIAIgJBAWo2AgBBACEAAkAgDEUNACAMQQFrQQJ2QQFqIgBBAXEhCUEAIQMCQCAMQQVJBEBBACEADAELIABB/v///wdxIQQgDEEFa0F4cSEBQQAhAEEAIQUDQCACQQ9xQdCcAmotAABBDCADa3QgAHIgAkEEdkEPcUHQnAJqLQAAQQwgA0EEcmt0ciEAIAJBCHYhAiADQQhqIQMgBUECaiIFIARHDQALIAFBCGohAwsgCUUNACACQQ9xQdCcAmotAABBDCADa3QgAHIhAAsgDSAKQQF0aiAAQRAgDGt2OwEAIApBAWoiCiAQRw0ACwsgB0GAAWokAAuNDwEKfyMAQeABayIFJAAgBUIANwMIAkACQCADKAIAIghBAEoEQCADKAIEIQcDQCAEIAdqLQAABEAgBkEBTARAIAVBCGogBkECdGogBDYCAAsgBkEBaiEGCyAGQQNIIAggBEEBaiIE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Ai0AAToAACAKIANBAnJqIAItAAI6AAAgCiADQQNyaiACLQADOgAAIAJBBGohAiADQQRqIgMgAEcNAAsLIAQEQANAIAMgCmogAi0AADoAACACQQFqIQIgA0EBaiEDIAdBAWoiByAERw0ACwsgBiEEIA1BDkoNAQsgBSAKaiEDQQAhB0EAIAQiAmtBA3EiAARAA0AgAiAKaiADLQAAOgAAIAJBAWohAiAHQQFqIgcgAEcNAAsLIARBBWtBA0kNAANAIAIgCmoiACADLQAAOgAAIAAgAy0AADoAASAAIAMtAAA6AAIgACADLQAAOgADIAJBBGoiAkEIRw0ACwsgAUEYaiERAkAgF0EATARAIAZBAWshBEEAIQYMAQsgBkEDcSEFIA8gECgCIGshAkEAIQECQCAGQQFrIgRBA0kEQEEAIQMMAQsgBkF8cSEAQQAhAwNAIAMgEWogAi0AADoAACARIANBAXJqIAItAAE6AAAgESADQQJyaiACLQACOgAAIBEgA0EDcmogAi0AAzoAACACQQRqIQIgA0EEaiIDIABHDQALCyAFBEADQCADIBFqIAItAAA6AAAgAkEBaiECIANBAWohAyABQQFqIgEgBUcNAAsLIA1BDkoNAQsgBCARaiEBQQAhA0EAIAYiAmtBA3EiAARAA0AgAiARaiABLQAAOgAAIAJBAWohAiADQQFqIgMgAEcNAAsLIAZBBWtBA0kNAANAIAIgEWoiACABLQAAOgAAIAAgAS0AADoAASAAIAEtAAA6AAIgACABLQAAOgADIAJBBGoiAkEIRw0ACwsLkgMAIAEgAC0AYyAALQBiIAAtAGEgAC0AYCAALQBDIAAtAEIgAC0AQSAALQBAIAAtACMgAC0AIiAALQAhIAAtACAgAC0AAyAALQACIAAtAAAgAC0AAWpqampqampqampqampqajYCACABIAAtAGcgAC0AZiAALQBlIAAtAGQgAC0ARyAALQBGIAAtAEUgAC0ARCAALQAnIAAtACYgAC0AJSAALQAkIAAtAAcgAC0ABiAALQAEIAAtAAVqampqampqampqampqamo2AgQgASAALQBrIAAtAGogAC0AaSAALQBoIAAtAEsgAC0ASiAALQBJIAAtAEggAC0AKyAALQAqIAAtACkgAC0AKCAALQALIAAtAAogAC0ACCAALQAJampqampqampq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dSIHcyAHayA0bGogJSAjayIHIAYgA2siA2siBiAGQR91IgZzIAZrIDVsaiADIAdqIgMgA0EfdSIDcyADayA2bGogSSAMayIDIFIgTWsiDGoiBiAGQR91IgZzIAZrIDJsaiAMIANrIgMgA0EfdSIDcyADayAxbGogUyBKayIDIANBH3UiA3MgA2sgMGxqIBMgBWsiBSBIICBrIgNqIhMgTCBLayIMIFEgT2siBmoiIGoiByAHQR91IgdzIAdrIC9saiADIAVrIgUgBiAMayIDaiIMIAxBH3UiDHMgDGsgLmxqIAMgBWsiBSAFQR91IgVzIAVrIC1saiAgIBNrIgUgBUEfdSIFcyAFayAsbGogCyASayISIB8gF2siC2oiBSAiICFrIgMgAiAkayICaiIXaiITIBNBH3UiE3MgE2sgK2xqIAsgEmsiEiACIANrIgJqIgsgC0EfdSILcyALayAqbGogAiASayICIAJBH3UiAnMgAmsgKWxqIBcgBWsiAiACQR91IgJzIAJrIChsamsgESAKayICIEYgP2siCmoiESARQR91IhFzIBFrIDZsaiAKIAJrIgIgAkEfdSICcyACayA1bGogRyAcayICIAJBH3UiAnMgAmsgNGxqIAQgCGsiAiAOIAlrIghqIgQgGiAPayIJIBAgG2siDmoiCmoiDyAeIB1rIhogPSAWayIbaiIQIEEgQGsiESBEIENrIhxqIh1qIh5qIhYgFkEfdSIWcyAWayAzbGogCiAEayIEIB0gEGsiCmoiECAQQR91IhBzIBBrIDJsaiAKIARrIgQgBEEfdSIEcyAEayAxbGogHiAPayIEIARBH3UiBHMgBGsgMGxqIAggAmsiAiAOIAlrIghqIgQgGyAaayIJIBwgEWsiDmoiCmoiDyAPQR91Ig9zIA9rIC9saiAIIAJrIgIgDiAJayIIaiIJIAlBH3UiCXMgCWsgLmxqIAggAmsiAiACQR91IgJzIAJrIC1saiAKIARrIgIgAkEfdSICcyACayAsbGogFSANayICIDsgOmsiCGoiBCA+IDxrIg0gRSBCayIJaiIOaiIVIBVBH3UiFXMgFWsgK2xqIAggAmsiAiAJIA1rIghqIg0gDUEfdSINcyANayAqbGogCCACayICIAJBH3UiAnMgAmsgKWxqIA4gBGsiAiACQR91IgJzIAJrIChsaiICIAJBH3UiAnMgAmtBBXZqIRkgFEEMSSECIBRBBGohFCACDQALIBhBgANJIQIgGEGAAWohGCACDQALIBkLshMBDH8jAEEgayIFJAAgACgCKCIEQQRrKAIAIQIgACAEKAIAIgNBGHZBAXE2AnwgACADQRd2QQFxIgc2AnggACADQRZ2QQFxIgs2AnQgACADQRN2QQFxIgg2AnAgACADQRJ2QQFxIgk2AmxBDyEEIAAgA0EPdkEBcTYCaCAAIANBDnZBAXE2AmQgACADQQ12QQFxNgJgIAAgA0EMdkEBcTYCXCAAIAJBF3ZBAXEiCjYCnAEgACACQRV2QQFxIgw2ApgBIAAgAkETdkEBcSIDNgKUASAAIAJBEXZBAXEiBjYCkAEgACACQQ92QQFxNgKMASAAIAJBC3ZBAXE2AogBIAAgAkEHdkEBcTYChAEgACACQQN2QQFxNgKAASAFIAAoAhgiAkH8rAFqNgIcIAUgAkG8M2o2AhggBSACQeweajYCFCAFQQI2AhAgBUKAgICAcDcCBCAGIAlqIQIgAUHIBGohCQJ/AkAgAS8B5gQNAEEOIQQgAS8B5AQNAEENIQQgAS8B4gQNAEEMIQQgAS8B4AQNAEELIQQgAS8B3gQNAEEKIQQgAS8B3AQNAEEJIQQgAS8B2gQNAEEIIQQgAS8B2AQNAEEHIQQgAS8B1gQNAEEGIQQgAS8B1AQNAEEFIQQgAS8B0gQNAEEEIQQgAS8B0AQNAEEDIQQgAS8BzgQNAEECIQQgAS8BzAQNAEEBIQQgAS8BygQNAEEAIgQgAS8ByARFDQEaCyAFIAQ2AghBAQshBCAFIAk2AgwgAiAFQQRqECUhCSAAIAQ2AmwgACAENgKQASAFQX82AgggAUHoBGohBiAEIAhqIQhBDyECAn8CQCABLwGGBQ0AQQ4hAiABLwGEBQ0AQQ0hAiABLwGCBQ0AQQwhAiABLwGABQ0AQQshAiABLwH+BA0AQQohAiABLwH8BA0AQQkhAiABLwH6BA0AQQghAiABLwH4BA0AQQchAiABLwH2BA0AQQYhAiABLwH0BA0AQQUhAiABLwHyBA0AQQQhAiABLwHwBA0AQQMhAiABLwHuBA0AQQIhAiABLwHsBA0AQQEhAiABLwHqBA0AQQAiAiABLwHoBEUNARoLIAUgAjYCCEEBCyECIAUgBjYCDCAIIAVBBGoQJSEIIAAgAjYCcCAAIAI2ApABIAVBfzYCCCABQYgFaiEGIAMgBGohBEEPIQMCfwJAIAEvAaYFDQBBDiEDIAEvAaQFDQBBDSEDIAEvAaIFDQBBDCEDIAEvAaAFDQBBCyEDIAEvAZ4FDQBBCiEDIAEvAZwFDQBBCSEDIAEvAZoFDQBBCCEDIAEvAZgFDQBBByEDIAEvAZYFDQBBBiEDIAEvAZQFDQBBBSEDIAEvAZIFDQBBBCEDIAEvAZAFDQBBAyEDIAEvAY4FDQBBAiEDIAEvAYwFDQBBASEDIAEvAYoFDQBBACIDIAEvAYgFRQ0BGgsgBSADNgIIQQELIQMgBSAGNgIMIAQgBUEEahAlIQYgACADNgJsIAAgAzYClAEgBUF/NgIIIAFBqAVqIQQgAiADaiEDQQ8hAgJ/AkAgAS8BxgUNAEEOIQIgAS8BxAUNAEENIQIgAS8BwgUNAEEMIQIgAS8BwAUNAEELIQIgAS8BvgUNAEEKIQIgAS8BvAUNAEEJIQIgAS8BugUNAEEIIQIgAS8BuAUNAEEHIQIgAS8BtgUNAEEGIQIgAS8BtAUNAEEFIQIgAS8BsgUNAEEEIQIgAS8BsAUNAEEDIQIgAS8BrgUNAEECIQIgAS8BrAUNAEEBIQIgAS8BqgUNAEEAIgIgAS8BqAVFDQEaCyAFIAI2AghBAQshAiAFIAQ2AgwgAyAFQQRqECUhDSAAIAI2AnAgACACNgKUASAFQX82AgggAUHIBWohBCALIAxqIQNBDyECAn8CQCABLwHmBQ0AQQ4hAiABLwHkBQ0AQQ0hAiABLwHiBQ0AQQwhAiABLwHgBQ0AQQshAiABLwHeBQ0AQQohAiABLwHcBQ0AQQkhAiABLwHaBQ0AQQghAiABLwHYBQ0AQQchAiABLwHWBQ0AQQYhAiABLwHUBQ0AQQUhAiABLwHSBQ0AQQQhAiABLwHQBQ0AQQMhAiABLwHOBQ0AQQIhAiABLwHMBQ0AQQEhAiABLwHKBQ0AQQAiAiABLwHIBUUNARoLIAUgAjYCCEEBCyECIAUgBDYCDCADIAVBBGoQJSELIAAgAjYCdCAAIAI2ApgBIAVBfzYCCCABQegFaiEEIAIgB2ohB0EPIQMCfwJAIAEvAYYGDQBBDiEDIAEvAYQGDQBBDSEDIAEvAYIGDQBBDCEDIAEvAYAGDQBBCyEDIAEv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ICUgBSkDSCIhIAUpA0AiHnxCCIYgH0LgCHwgHyAJQQhBAhAzGyImIAUpA1AiH3wgKH58IiBXBEAgIiEeICchISAkIR8gCCEDIAYhCCAlISAgIyEmDAELIAUoAqAHIQogAUECNgLcBiALIAlBgAIQGBogACgCsAIEQCABIAUoAqQHNgLkBiABIAUvAagHOwHoBgsgBiEDCyAFIAAgBUFAayISIAhBAxA2NgKgByANIAgQMSEGIAVCggU3A1AgBUIANwNIIAUgBqw3A0AgBSAAIBIQSKwiJDcDWAJAICAgBSkDSCIiIAUpA0AiI3xCCIYgJELgCHwgJCAJQQhBAhAzGyIkIAUpA1AiJXwgKH58IidXBEAgAS0A3AZBAnRBDHEhBgwBCyAFKAKgByEKIAFBAzYC3AYgCyAJQYACEBgaQQwhBiAAKAKwAgRAIAEgBSgCpAc2AuQGIAEgBS8BqAc7AegGCyAjIR4gIiEhICUhHyAIIQMgJyEgICQhJgsgACgCHCIIIAgtAABB8wFxIAZyOgAAIAEgASkDACAefDcDACABIAEpAwggIXw3AwggASABKQMYICZ8NwMYIAEgASkDECAffDcDECABIAEoAuAGIApyNgLgBiABIAEpAyAgIHw3AyAgAyAERwRAIAQgAykAADcAACAEIAMpAAg3AAggByADKQAoNwA4IAcgAykAIDcAMCAHIAMpAEg3AFggByADKQBANwBQIAcgAykAaDcAeCAHIAMpAGA3AHAgByADKQCIATcAmAEgByADKQCAATcAkAEgByADKQCgATcAsAEgByADKQCoATcAuAEgByADKQDAATcA0AEgByADKQDIATcA2AEgByADKQDgATcA8AEgByADKQDoATcA+AELIAAoArACIgMEQCAAIAEtAOQGOgCsAiAAIAEsAOYGQQNsQQJ2OgCtAiADIAAoAgBBAnRqIgMgAS0A5QY6AAAgAyABLQDmBiAALQCtAms6AAEgACABLQDnBjoArgIgACABLADpBkEDbEECdjoArwIgACgCsAIgACgCAEECdGoiAyABLQDoBjoAAiADIAEtAOkGIAAtAK8CazoAAwsgAkECRwRAIAEoAuAGIQMMBAsgAEEBNgKcAiAAKAIcLQAAQQNxQQFGBEAgACABIAAoAgwgACgCJC0AABA3IQkMAgsgACgCGCELIAAQUSAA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AXYhAyAKDQALCyAMIAFBAXRqIAIgB2o7AQAgAUEBaiIBQcQARw0ACyALQQFqIgtBCEcNAAsgACAIQcABbGoiAUHgkAFqIARB3MEAajYCACABQdyQAWogBEHUwABqNgIAIAFB2JABaiAEQcw/ajYCACABQdSQAWogBEHEPmoiAzYCACABQdCQAWogBEG8PWoiAjYCACABQcyQAWogBEG0PGoiBTYCACABQciQAWogAzYCACABQcSQAWogAjYCACABQcCQAWogBTYCACABQbyQAWogAzYCACABQbiQAWogAjYCACABQbSQAWogBTYCACABQbCQAWogAzYCACABQayQAWogAjYCACABQaiQAWogBTYCACABQaSQAWogAzYCACABQaCQAWogAjYCACABQZyQAWogBTYCACABQZiQAWogAzYCACABQZSQAWogAjYCACABQZCQAWogBTYCACABQYyQAWogAzYCACABQYiQAWogAjYCACABQYSQAWogBTYCACABQYCQAWogAzYCACABQfyPAWogAjYCACABQfiPAWogBTYCACABQfSPAWogBEGsO2o2AgAgAUHwjwFqIARBpDpqNgIAIAFB7I8BaiAEQZw5ajYCACABQeiPAWogBEGUOGo2AgAgAUHkjwFqIARBjDdqNgIAIAFB4I8BaiAEQYQ2ajYCACABQdyPAWogAzYCACABQdiPAWogAjYCACABQdSPAWogBTYCACABQdCPAWogBEH8NGo2AgAgAUHMjwFqIARB9DNqNgIAIAFByI8BaiAEQewyajYCACABQcSPAWogBEHkMWo2AgAgAUHAjwFqIARB3DBqNgIAIAFBvI8BaiAEQdQvajYCACABQbiPAWogBEHMLmo2AgAgAUG0jwFqIARBxC1qNgIAIAFBsI8BaiAEQbwsajYCACABQayPAWogBEG0K2o2AgAgAUGojwFqIARBrCpqNgIAIAFBpI8BaiAEQaQpajYCACAIQQFqIghBBEcNAAsgAEEANgKklQELC5oEAQl/IANBAEoEQCADQQF0IgdBAXJBAXQhCCADQQJ0IgpBAXJBAXQhCQNAIAIgAS8BAkECdEHQrgJqKAIAIAEvAQBBAnRB0K4CaigCACAALwECQQJ0QdCuAmooAgAgAC8BAEECdEHQrgJqKAIAampqQQN0QRBqIgVB4P8AcSAFQQx2Qfz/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ACATIAtrIgIgAkEfdSICcyACa2xqQdKtAS8BACABIANqIgMgBSAHaiIBaiICIA0gDmoiByAAIBFqIgBqIgRqIgUgBUEfdSIFcyAFa2xqQdqtAS8BACABIANrIgMgACAHayIAaiIBIAFBH3UiAXMgAWtsakHirQEvAQAgACADayIAIABBH3UiAHMgAGtsakHqrQEvAQAgBCACayIAIABBH3UiAHMgAGtsampB3K0BLwEAIAogCWsiACASIA9rIgNqIgEgAUEfdSIBcyABa2xqQeStAS8BACADIABrIgAgAEEfdSIAcyAAa2xqQeytAS8BACAUIAxrIgAgAEEfdSIAcyAAa2xqakHerQEvAQAgFyAWayIAIB0gGWsiA2oiASABQR91IgFzIAFrbGpB5q0BLwEAIAMgAGsiACAAQR91IgBzIABrbGpB7q0BLwEAIB4gGGsiACAAQR91IgBzIABrbGoL+iUCA38BfiAAQYAIagJ/IAIEQCACLQAHIAItAAYgAi0ABSACLQAEIAItAAMgAi0AAiACLQAAIAItAAFqampqampqIQMCfyABBEAgAS0AByABLQAGIAEtAAUgAS0ABCABLQADIAEtAAIgAS0AASADIAEtAABqampqampqagwBCyADQQF0C0EIakEEdgwBC0GAASABRQ0AGiABLQAHIAEtAAYgAS0ABSABLQAEIAEtAAMgAS0AAiABLQAAIAEtAAFqampqampqQQF0QQhqQQR2C61C/wGDQoGChIiQoMCAAX4iBjcAACAAIAY3AOAJIAAgBjcAwAkgACAGNwCgCSAAIAY3AIAJIAAgBjcA4AggACAGNwDACCAAIAY3AKAIIAACfiACBEAgACACKQAANwCACiAAIAIpAAA3AKAKIAAgAikAADcAwAogACACKQAANwDgCiAAIAIpAAA3AIALIAAgAikAADcAoAsgACACKQAANwDACyACKQAADAELIABC//79+/fv37//ADcAwAsgAEL//v379+/fv/8ANwCgCyAAQv/+/fv379+//wA3AIALIABC//79+/fv37//ADcA4AogAEL//v379+/fv/8ANwDACiAAQv/+/fv379+//wA3AKAKIABC//79+/fv37//ADcAgApC//79+/fv37//AAs3AOALAn8CfwJAAkACQCABBEAgAEGQCmogATEAAEKBgoSIkKDAgAF+NwAAIAAgATEAAUKBgoSIkKDAgAF+NwCwCiAAIAExAAJCgYKEiJCgwIABfjcA0AogACABMQADQoGChIiQoMCAAX43APAKIAAgATEABEKBgoSIkKDAgAF+NwCQCyAAIAExAAVCgYKEiJCgwIABfjcAsAsgACABMQAGQoGChIiQoMCAAX43ANALIAAgATEAB0KBgoSIkKDAgAF+NwDwCyACRQ0CIABB79YCIAFBAWstAABrIgMgAS0AAGoiBCACLQAAai0AADoAkAggACAEIAItAAFqLQAAOgCRCCAAIAQgAi0AAmotAAA6AJIIIAAgBCACLQADai0AADoAkwggACAEIAItAARqLQAAOgCUCCAAIAQgAi0ABWotAAA6AJUIIAAgBCACLQAGai0AADoAlgggACAEIAItAAdqLQAAOgCXCCAAIAMgAS0AAWoiBCACLQAAai0AADoAsAggACAEIAItAAFqLQAAOgCxCCAAIAQgAi0AAmotAAA6ALIIIAAgBCACLQADai0AADoAswggACAEIAItAARqLQAAOgC0CCAAIAQgAi0ABWotAAA6ALUIIAAgBCACLQAGai0AADoAtgggACAEIAItAAdqLQAAOgC3CCAAIAMgAS0AAmoiBCACLQAAai0AADoA0AggACAEIAItAAFqLQAAOgDRCCAAIAQgAi0AAmotAAA6ANIIIAAgBCACLQADai0AADoA0wggACAEIAItAARqLQAAOgDUCCAAIAQgAi0ABWotAAA6ANUIIAAgBCACLQAGai0AADoA1gggACAEIAItAAdqLQAAOgDXCCAAIAMgAS0AA2oiBCACLQAAai0AADoA8AggACAEIAItAAFqLQAAOgDxCCAAIAQgAi0AAmotAAA6APIIIAAgBCACLQADai0AADoA8wggACAEIAItAARqLQAAOgD0CCAAIAQgAi0ABWotAAA6APUIIAAgBCACLQAGai0AADoA9gggACAEIAItAAdqLQAAOgD3CCAAIAMgAS0ABGoiBCACLQAAai0AADoAkAkgACAEIAItAAFqLQAAOgCRCSAAIAQgAi0AAmotAAA6AJIJIAAgBCACLQADai0AADoAkwkgACAEIAItAARqLQAAOgCUCSAAIAQgAi0ABWotAAA6AJUJIAAgBCACLQAGai0AADoAlgkgACAEIAItAAdqLQAAOgCXCSAAIAMgAS0ABWoiBCACLQAAai0AADoAsAkgACAEIAItAAFqLQAAOgCxCSAAIAQgAi0AAmotAAA6ALIJIAAgBCACLQADai0AADoAswkgACAEIAItAARqLQAAOgC0CSAAIAQgAi0ABWotAAA6ALUJIAAgBCACLQAGai0AADoAtgkgACAEIAItAAdqLQAAOgC3CSAAIAMgAS0ABmoiBCACLQAAai0AADoA0AkgACAEIAItAAFqLQAAOgDRCSAAIAQgAi0AAmotAAA6ANIJIAAgBCACLQADai0AADoA0wkgACAEIAItAARqLQAAOgDUCSAAIAQgAi0ABWotAAA6ANUJIAAgBCACLQAGai0AADoA1gkgACAEIAItAAdqLQAAOgDXCSAAIAMgAS0AB2oiAyACLQAAai0AADoA8AkgACADIAItAAFqLQAAOgDxCSAAIAMgAi0AAmotAAA6APIJIAAgAyACLQADai0AADoA8wkgACADIAItAARqLQAAOgD0CSAAIAMgAi0ABWotAAA6APUJIAAgAyACLQAGai0AADoA9gkgACADIAItAAdqLQAAOgD3CQwBCyAAQoGDhoyYsODAgX83APALIABCgYOGjJiw4MCBfzcA0AsgAEKBg4aMmLDgwIF/NwCwCyAAQoGDhoyYsODAgX83AJALIABCgYOGjJiw4MCBfzcA8AogAEKBg4aMmLDgwIF/NwDQCiAAQoGDhoyYsODAgX83ALAKIABCgYOGjJiw4MCBfzcAkAogAkUNAiAAIAIpAAA3AJAIIAAgAikAADcAsAggACACKQAANwDQCCAAIAIpAAA3APAIIAAgAikAADcAkAkgACACKQAANwCwCSAAIAIpAAA3ANAJIAAgAikAADcA8AkLIAFBEGpBACABGyEEIAItAA8gAi0ADiACLQANIAItAAwgAi0ACyACLQAKIAItAAggAi0ACWpqampqamohAwJ/IAEEQCAELQAHIAQtAAYgBC0ABSAELQAEIAQtAAMgBC0AAiAELQABIAMgBC0AAGpqampqampqDAELIANBAXQLQQhqQQR2IQUgAkEIagwDCyAAQZAIaiABMQAAQoGChIiQoMCAAX43AAAgACABMQABQoGChIiQoMCAAX43ALAIIAAgATEAAkKBgoSIkKDAgAF+NwDQCCAAIAExAANCgYKEiJCgwIABfjcA8AggACABMQAEQoGChIiQoMCAAX43AJAJIAAgATEABUKBgoSIkKDAgAF+NwCwCSAAIAExAAZCgYKEiJCgwIABfjcA0AkgACABMQAHQoGChIiQoMCAAX43APAJIAEtABcgAS0AFiABLQAVIAEtABQgAS0AEyABLQASIAEtABAgAS0AEWpqampqampBAXRBCGpBBHYhBSABQRBqDAELIABCgYOGjJiw4MCBfzcA8AkgAEKBg4aMmLDgwIF/NwDQCSAAQoGDhoyYsODAgX83ALAJIABCgYOGjJiw4MCBfzcAkAkgAEKBg4aMmLDgwIF/NwDwCCAAQoGDhoyYsODAgX83ANAIIABCgYOGjJiw4MCBfzcAsAggAEKBg4aMmLDgwIF/NwCQCEGAASEFQQALIQRBAAshAyAAIAWtQv8Bg0KBgoSIkKDAgAF+IgY3AOgJIAAgBjcAyAkgACAGNwCoCSAAIAY3AIgJIAAgBjcA6AggACAGNwDICCAAIAY3AKgIIAAgBjcAiAggAAJ+IAIEQCAAIAMpAAA3AIgKIAAgAykAADcAqAogACADKQAANwDICiAAIAMpAAA3AOgKIAAgAykAADcAiAsgACADKQAANwCoCyAAIAMpAAA3AMgLIAMpAAAMAQsgAEL//v379+/fv/8ANwDICyAAQv/+/fv379+//wA3AKgLIABC//79+/fv37//ADcAiAsgAEL//v379+/fv/8ANwDoCiAAQv/+/fv379+//wA3AMgKIABC//79+/fv37//ADcAqAogAEL//v379+/fv/8ANwCICkL//v379+/fv/8ACzcA6AsgAQRAIABBmApqIAQxAABCgYKEiJCgwIABfjcAACAAIAQxAAFCgYKEiJCgwIABfjcAuAogACAEMQACQoGChIiQoMCAAX43ANgKIAAgBDEAA0KBgoSIkKDAgAF+NwD4CiAAIAQxAARCgYKEiJCgwIABfjcAmAsgACAEMQAFQoGChIiQoMCAAX43ALgLIAAgBDEABkKBgoSIkKDAgAF+NwDYCyAAIAQxAAdCgYKEiJCgwIABfjcA+AsgAkUEQCAAQZgIaiAEMQAAQoGChIiQoMCAAX43AAAgACAEMQABQoGChIiQoMCAAX43ALgIIAAgBDEAAkKBgoSIkKDAgAF+NwDYCCAAIAQxAANCgYKEiJCgwIABfjcA+AggACAEMQAEQoGChIiQoMCAAX43AJgJIAAgBDEABUKBgoSIkKDAgAF+NwC4CSAAIAQxAAZCgYKEiJCgwIABfjcA2AkgACAEMQAHQoGChIiQoMCAAX43APgJDwsgAEHv1gIgBEEBay0AAGsiASAELQAAaiICIAMtAABqLQAAOgCYCCAAIAIgAy0AAWotAAA6AJkIIAAgAiADLQACai0AADoAmgggACACIAMtAANqLQAAOgCbCCAAIAIgAy0ABGotAAA6AJwIIAAgAiADLQAFai0AADoAnQggACACIAMtAAZqLQAAOgCeCCAAIAIgAy0AB2otAAA6AJ8IIAAgASAELQABaiICIAMtAABqLQAAOgC4CCAAIAIgAy0AAWotAAA6ALkIIAAgAiADLQACai0AADoAugggACACIAMtAANqLQAAOgC7CCAAIAIgAy0ABGotAAA6ALwIIAAgAiADLQAFai0AADoAvQggACACIAMtAAZqLQAAOgC+CCAAIAIgAy0AB2otAAA6AL8IIAAgASAELQACaiICIAMtAABqLQAAOgDYCCAAIAIgAy0AAWotAAA6ANkIIAAgAiADLQACai0AADoA2gggACACIAMtAANqLQAAOgDbCCAAIAIgAy0ABGotAAA6ANwIIAAgAiADLQAFai0AADoA3QggACACIAMtAAZqLQAAOgDeCCAAIAIgAy0AB2otAAA6AN8IIAAgASAELQADaiICIAMtAABqLQAAOgD4CCAAIAIgAy0AAWotAAA6APkIIAAgAiADLQACai0AADoA+gggACACIAMtAANqLQAAOgD7CCAAIAIgAy0ABGotAAA6APwIIAAgAiADLQAFai0AADoA/QggACACIAMtAAZqLQAAOgD+CCAAIAIgAy0AB2otAAA6AP8IIAAgASAELQAEaiICIAMtAABqLQAAOgCYCSAAIAIgAy0AAWotAAA6AJkJIAAgAiADLQACai0AADoAmgkgACACIAMtAANqLQAAOgCbCSAAIAIgAy0ABGotAAA6AJwJIAAgAiADLQAFai0AADoAnQkgACACIAMtAAZqLQAAOgCeCSAAIAIgAy0AB2otAAA6AJ8JIAAgASAELQAFaiICIAMtAABqLQAAOgC4CSAAIAIgAy0AAWotAAA6ALkJIAAgAiADLQACai0AADoAugkgACACIAMtAANqLQAAOgC7CSAAIAIgAy0ABGotAAA6ALwJIAAgAiADLQAFai0AADoAvQkgACACIAMtAAZqLQAAOgC+CSAAIAIgAy0AB2otAAA6AL8JIAAgASAELQAGaiICIAMtAABqLQAAOgDYCSAAIAIgAy0AAWotAAA6ANkJIAAgAiADLQACai0AADoA2gkgACACIAMtAANqLQAAOgDbCSAAIAIgAy0ABGotAAA6ANwJIAAgAiADLQAFai0AADoA3QkgACACIAMtAAZqLQAAOgDeCSAAIAIgAy0AB2otAAA6AN8JIAAgASAELQAHaiIBIAMtAABqLQAAOgD4CSAAIAEgAy0AAWotAAA6APkJIAAgASADLQACai0AADoA+gkgACABIAMtAANqLQAAOgD7CSAAIAEgAy0ABGotAAA6APwJIAAgASADLQAFai0AADoA/QkgACABIAMtAAZqLQAAOgD+CSAAIAEgAy0AB2otAAA6AP8JDwsgAEKBg4aMmLDgwIF/NwD4CyAAQoGDhoyYsODAgX83ANgLIABCgYOGjJiw4MCBfzcAuAsgAEKBg4aMmLDgwIF/NwCYCyAAQoGDhoyYsODAgX83APgKIABCgYOGjJiw4MCBfzcA2AogAEKBg4aMmLDgwIF/NwC4CiAAQoGDhoyYsODAgX83AJgKIAIEQCAAIAMpAAA3AJgIIAAgAykAADcAuAggACADKQAANwDYCCAAIAMpAAA3APgIIAAgAykAADcAmAkgACADKQAANwC4CSAAIAMpAAA3ANgJIAAgAykAADcA+AkPCyAAQoGDhoyYsODAgX83APgJIABCgYOGjJiw4MCBfzcA2AkgAEKBg4aMmLDgwIF/NwC4CSAAQoGDhoyYsODAgX83AJgJIABCgYOGjJiw4MCBfzcA+AggAEKBg4aMmLDgwIF/NwDYCCAAQoGDhoyYsODAgX83ALgIIABCgYOGjJiw4MCBfzcAmAgLwSECAX4DfyAAAn8gAgRAIAItAA8gAi0ADiACLQANIAItAAwgAi0ACyACLQAKIAItAAkgAi0ACCACLQAHIAItAAYgAi0ABSACLQAEIAItAAMgAi0AAiACLQAAIAItAAFqampqampqampqampqamohBAJ/IAEEQCABLQAPIAEtAA4gAS0ADSABLQAMIAEtAAsgAS0ACiABLQAJIAEtAAggAS0AByABLQAGIAEtAAUgAS0ABCABLQADIAEtAAIgAS0AASAEIAEtAABqampqampqampqampqampqDAELIARBAXQLQRBqQQV2DAELQYABIAFFDQAaIAEtAA8gAS0ADiABLQANIAEtAAwgAS0ACyABLQAKIAEtAAkgAS0ACCABLQAHIAEtAAYgAS0ABSABLQAEIAEtAAMgAS0AAiABLQAAIAEtAAFqampqampqampqampqampBAXRBEGpBBXYLrUL/AYNCgYKEiJCgwIABfiIDNwAIIAAgAzcAACAAIAM3ACAgACADNwAoIAAgAzcAQCAAIAM3AEggACADNwBgIAAgAzcAaCAAIAM3AIABIAAgAzcAiAEgACADNwCgASAAIAM3AKgBIAAgAzcAwAEgACADNwDIASAAIAM3AOgBIAAgAzcA4AEgACADNwCIAiAAIAM3AIACIAAgAzcAqAIgACADNwCgAiAAIAM3AMACIAAgAzcAyAIgACADNwDgAiAAIAM3AOgCIAAgAzcAgAMgACADNwCIAyAAIAM3AKADIAAgAzcAqAMgACADNwDAAyAAIAM3AMgDIAAgAzcA4AMgACADNwDoAwJAIAIEQCAAIAIpAAA3AIAEIAAgAikACDcAiAQgACACKQAINwCoBCAAIAIpAAA3AKAEIAAgAikACDcAyAQgACACKQAANwDABCAAIAIpAAg3AOgEIAAgAikAADcA4AQgACACKQAINwCIBSAAIAIpAAA3AIAFIAAgAikACDcAqAUgACACKQAANwCgBSAAIAIpAAg3AMgFIAAgAikAADcAwAUgACACKQAINwDoBSAAIAIpAAA3AOAFIAAgAikACDcAiAYgACACKQAANwCABiAAIAIpAAg3AKgGIAAgAikAADcAoAYgACACKQAINwDIBiAAIAIpAAA3AMAGIAAgAikACDcA6AYgACACKQAANwDgBiAAIAIpAAg3AIgHIAAgAikAADcAgAcgACACKQAINwCoByAAIAIpAAA3AKAHIAAgAikACDcAyAcgACACKQAANwDAByAAIAIpAAg3AOgHIAAgAikAADcA4AcMAQsgAEL//v379+/fv/8ANwCABCAAQv/+/fv379+//wA3AIgEIABC//79+/fv37//ADcAqAQgAEL//v379+/fv/8ANwCgBCAAQv/+/fv379+//wA3AMgEIABC//79+/fv37//ADcAwAQgAEL//v379+/fv/8ANwDoBCAAQv/+/fv379+//wA3AOAEIABC//79+/fv37//ADcAiAUgAEL//v379+/fv/8ANwCABSAAQv/+/fv379+//wA3AKgFIABC//79+/fv37//ADcAoAUgAEL//v379+/fv/8ANwDIBSAAQv/+/fv379+//wA3AMAFIABC//79+/fv37//ADcA6AUgAEL//v379+/fv/8ANwDgBSAAQv/+/fv379+//wA3AIgGIABC//79+/fv37//ADcAgAYgAEL//v379+/fv/8ANwCoBiAAQv/+/fv379+//wA3AKAGIABC//79+/fv37//ADcAyAYgAEL//v379+/fv/8ANwDABiAAQv/+/fv379+//wA3AOgGIABC//79+/fv37//ADcA4AYgAEL//v379+/fv/8ANwCIByAAQv/+/fv379+//wA3AIAHIABC//79+/fv37//ADcAqAcgAEL//v379+/fv/8ANwCgByAAQv/+/fv379+//wA3AMgHIABC//79+/fv37//ADcAwAcgAEL//v379+/fv/8ANwDoByAAQv/+/fv379+//wA3AOAHCwJAIAEEQCAAIAExAABCgYKEiJCgwIABfiIDNwCYBCAAIAM3AJAEIAAgATEAAUKBgoSIkKDAgAF+IgM3ALgEIAAgAzcAsAQgACABMQACQoGChIiQoMCAAX4iAzcA2AQgACADNwDQBCAAIAExAANCgYKEiJCgwIABfiIDNwD4BCAAIAM3APAEIAAgATEABEKBgoSIkKDAgAF+IgM3AJgFIAAgAzcAkAUgACABMQAFQoGChIiQoMCAAX4iAzcAuAUgACADNwCwBSAAIAExAAZCgYKEiJCgwIABfiIDNwDYBSAAIAM3ANAFIAAgATEAB0KBgoSIkKDAgAF+IgM3APgFIAAgAzcA8AUgACABMQAIQoGChIiQoMCAAX4iAzcAmAYgACADNwCQBiAAIAExAAlCgYKEiJCgwIABfiIDNwC4BiAAIAM3ALAGIAAgATEACkKBgoSIkKDAgAF+IgM3ANgGIAAgAzcA0AYgACABMQALQoGChIiQoMCAAX4iAzcA+AYgACADNwDwBiAAIAExAAxCgYKEiJCgwIABfiIDNwCYByAAIAM3AJAHIAAgATEADUKBgoSIkKDAgAF+IgM3ALgHIAAgAzcAsAcgACABMQAOQoGChIiQoMCAAX4iAzcA2AcgACADNwDQByAAIAExAA9CgYKEiJCgwIABfiIDNwD4ByAAIAM3APAHIABBEGohBCACRQRAIAQgATEAAEKBgoSIkKDAgAF+IgM3AAggBCADNwAAIAAgATEAAUKBgoSIkKDAgAF+IgM3ADggACADNwAwIAAgATEAAkKBgoSIkKDAgAF+IgM3AFggACADNwBQIAAgATEAA0KBgoSIkKDAgAF+IgM3AHggACADNwBwIAAgATEABEKBgoSIkKDAgAF+IgM3AJgBIAAgAzcAkAEgACABMQAFQoGChIiQoMCAAX4iAzcAuAEgACADNwCwASAAIAExAAZCgYKEiJCgwIABfiIDNwDYASAAIAM3ANABIAAgATEAB0KBgoSIkKDAgAF+IgM3APgBIAAgAzcA8AEgACABMQAIQoGChIiQoMCAAX4iAzcAmAIgACADNwCQAiAAIAExAAlCgYKEiJCgwIABfiIDNwC4AiAAIAM3ALACIAAgATEACkKBgoSIkKDAgAF+IgM3ANgCIAAgAzcA0AIgACABMQALQoGChIiQoMCAAX4iAzcA+AIgACADNwDwAiAAIAExAAxCgYKEiJCgwIABfiIDNwCYAyAAIAM3AJADIAAgATEADUKBgoSIkKDAgAF+IgM3ALgDIAAgAzcAsAMgACABMQAOQoGChIiQoMCAAX4iAzcA2AMgACADNwDQAyAAIAExAA9CgYKEiJCgwIABfiIDNwD4AyAAIAM3APADDwtB79YCIAFBAWstAABrIQYDQCAEIAYgASAFai0AAGoiACACLQAAai0AADoAACAEIAAgAi0AAWotAAA6AAEgBCAAIAItAAJqLQAAOgACIAQgACACLQADai0AADoAAyAEIAAgAi0ABGotAAA6AAQgBCAAIAItAAVqLQAAOgAFIAQgACACLQAGai0AADoABiAEIAAgAi0AB2otAAA6AAcgBCAAIAItAAhqLQAAOgAIIAQgACACLQAJai0AADoACSAEIAAgAi0ACmotAAA6AAogBCAAIAItAAtqLQAAOgALIAQgACACLQAMai0AADoADCAEIAAgAi0ADWotAAA6AA0gBCAAIAItAA5qLQAAOgAOIAQgACACLQAPai0AADoADyAEQSBqIQQgBUEBaiIFQRBHDQALDAELIABCgYOGjJiw4MCBfzcAkAQgAEKBg4aMmLDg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IAAtAEcgAS0AR2siAiACbGogAC0AYCABLQBgayICIAJsaiAALQBhIAEtAGFrIgIgAmxqIAAtAGIgAS0AYmsiAiACbGogAC0AYyABLQBjayICIAJsaiAALQBkIAEtAGRrIgIgAmxqIAAtAGUgAS0AZWsiAiACbGogAC0AZiABLQBmayICIAJsaiAALQBnIAEtAGdrIgIgAmxqIAAtAIABIAEtAIABayICIAJsaiAALQCBASABLQCBAWsiAiACbGogAC0AggEgAS0AggFrIgIgAmxqIAAtAIMBIAEtAIMBayICIAJsaiAALQCEASABLQCEAWsiAiACbGogAC0AhQEgAS0AhQFrIgIgAmxqIAAtAIYBIAEtAIYBayICIAJsaiAALQCHASABLQCHAWsiAiACbGogAC0AoAEgAS0AoAFrIgIgAmxqIAAtAKEBIAEtAKEBayICIAJsaiAALQCiASABLQCiAWsiAiACbGogAC0AowEgAS0AowFrIgIgAmxqIAAtAKQBIAEtAKQBayICIAJsaiAALQClASABLQClAWsiAiACbGogAC0ApgEgAS0ApgFrIgIgAmxqIAAtAKcBIAEtAKcBayICIAJsaiAALQDAASABLQDAAWsiAiACbGogAC0AwQEgAS0AwQFrIgIgAmxqIAAtAMIBIAEtAMIBayICIAJsaiAALQDDASABLQDDAWsiAiACbGogAC0AxAEgAS0AxAFrIgIgAmxqIAAtAMUBIAEtAMUBayICIAJsaiAALQDGASABLQDGAWsiAiACbGogAC0AxwEgAS0AxwFrIgIgAmxqIAAtAOABIAEtAOABayICIAJsaiAALQDhASABLQDhAWsiAiACbGogAC0A4gEgAS0A4gFrIgIgAmxqIAAtAOMBIAEtAOMBayICIAJsaiAALQDkASABLQDkAWsiAiACbGogAC0A5QEgAS0A5QFrIgIgAmxqIAAtAOYBIAEtAOYBayICIAJsaiAALQDnASABLQDnAWsiACAAbGoLnAMCA38BfEEDIQIDQCAFIAAgAUEDIAJBEEEQECSgIAAgAUEEIAJBEEEQECSgIAAgAUEFIAJBEEEQECSgIAAgAUEGIAJBEEEQECSgIAAgAUEHIAJBEEEQECSgIAAgAUEIIAJBEEEQECSgIAAgAUEJIAJBEEEQECSgIAAgAUEKIAJBEEEQECSgIAAgAUELIAJBEEEQECSgIAAgAUEMIAJBEEEQECSgIQUgAkEBaiICQQ1HDQALIAFBGGohAyAAQRhqIQQgAUEQaiEBIABBEGohAEEBIQIDQCAFIAAgASACQQFBCEEIECSgIAQgAyACQQFBCEEIECSgIAAgASACQQJBCEEIECSgIAQgAyACQQJBCEEIECSgIAAgASACQQNBCEEIECSgIAQgAyACQQNBCEEIECSgIAAgASACQQRBCEEIECSgIAQgAyACQQRBCEEIECSgIAAgASACQQVBCEEIECSgIAQgAyACQQVBCEEIECSgIAAgASACQQZBCEEIECSgIAQgAyACQQZBCEEIECSgIQUgAkEBaiICQQdHDQALIAULwAwBD38CQCAAKAKYAiIHRQ0AIAAoAhwtAAAiAUETcUERRg0AIAAoAhggAUEFdkEDcSIBQegFbGoiA0HACGooAgAhCyADQcQIaigCACENIAcgAUEJdCIOaiIHIAAoAgggACgCDBBkIAcrAwCgOQMAIAtBAEgNAEEEQQEgC0EBShshD0EAIAtrIQwDQCAMIA1qIgdBQGpBQU8EQCAHIQEgACgCGCICKAIAKAIkIgNBAEoEQCAHQQJBASADQQRLG3YiAUEJIANrIgMgASADSBshAQsgACgCECAAKAIMQYAEEBghA0EBIAEgAUEBTBsiBSAHQQF0aiEBAkAgAigCCEEBRgRAIANBBGohCCABQQF0QQFyIQVBACEBA0AgBSAIIAFBBXRqIgJBAWsiCS0AACIEIAItAAAiBmtBn58Bai0AAEECdCACQQJrLQAAIAItAAFrIgpBn58Bai0AAGpOBEAgCSAEIApBrI0BaiwAACAGIARrQQNsaiIEQQNqQQN1QaCWAWosAABqQZ+ZAWotAAA6AAAgAiAGIARBBGpBA3VBoJYBaiwAAGtBn5kBai0AADoAAAsgAUEBaiIBQRBHDQALIANBCGohCEEAIQEDQCAFIAggAUEFdGoiAkEBayIJLQAAIgQgAi0AACIGa0GfnwFqLQAAQQJ0IAJBAmstAAAgAi0AAWsiCkGfnwFqLQAAak4EQCAJIAQgCkGsjQFqLAAAIAYgBGtBA2xqIgRBA2pBA3VBoJYBaiwAAGpBn5kBai0AADoAACACIAYgBEEEakEDdUGglgFqLAAAa0GfmQFqLQAAOgAACyABQQFqIgFBEEcNAAsgA0EMaiEIQQAhAQNAIAUgCCABQQV0aiICQQFrIgktAAAiBCACLQAAIgZrQZ+fAWotAABBAnQgAkECay0AACACLQABayIKQZ+fAWotAABqTgRAIAkgBCAKQayNAWosAAAgBiAEa0EDbGoiBEEDakEDdUGglgFqLAAAakGfmQFqLQAAOgAAIAIgBiAEQQRqQQN1QaCWAWosAABrQZ+ZAWotAAA6AAALIAFBAWoiAUEQRw0ACyADQYABaiEIQQAhAQNAIAUgASAIaiICQSBrIgktAAAiBCACLQAAIgZrQZ+fAWotAABBAnQgAkFAai0AACACLQAgayIKQZ+fAWotAABqTgRAIAkgBCAKQayNAWosAAAgBiAEa0EDbGoiBEEDakEDdUGglgFqLAAAakGfmQFqLQAAOgAAIAIgBiAEQQRqQQN1QaCWAWosAABrQZ+ZAWotAAA6AAALIAFBAWoiAUEQRw0ACyADQYACaiEIQQAhAQNAIAUgASAIaiICQSBrIgktAAAiBCACLQAAIgZrQZ+fAWotAABBAnQgAkFAai0AACACLQAgayIKQZ+fAWotAABqTgRAIAkgBCAKQayNAWosAAAgBiAEa0EDbGoiBEEDakEDdUGglgFqLAAAakGfmQFqLQAAOgAAIAIgBiAEQQRqQQN1QaCWAWosAABrQZ+ZAWotAAA6AAALIAFBAWoiAUEQRw0ACyADQYADaiEGQQAhAQNAIAUgASAGaiIDQSBrIggtAAAiAiADLQAAIgRrQZ+fAWotAABBAnQgA0FAai0AACADLQAgayIJQZ+fAWotAABqTgRAIAggAiAJQayNAWosAAAgBCACa0EDbGoiAkEDakEDdUGglgFqLAAAakGfmQFqLQAAOgAAIAMgBCACQQRqQQN1QaCWAWosAABrQZ+ZAWotAAA6AAALIAFBAWoiAUEQRw0ACwwBCyADQQRqQQFBIEEQIAEgBUECIAdBDksgB0EnSxsiAhAtIANBCGpBAUEgQRAgASAFIAIQLSADQQxqQQFBIEEQIAEgBSACEC0gA0EUakEBQSBBCCABIAUgAhAtIANBHGpBAUEgQQggASAFIAIQLSADQYABakEgQQFBECABIAUgAhAtIANBgAJqQSBBAUEQIAEgBSACEC0gA0GAA2pBIEEBQRAgASAFIAIQLSADQZABakEgQQFBCCABIAUgAhAtIANBmAFqQSBBAUEIIAEgBSACEC0LIAAoApgCIA5qIAdBA3RqIgcgACgCCCAAKAIQEGQgBysDAKA5AwALIAwgD2oiDCALTA0ACwsLtQMBCH8gA0EASgRAA0AgAC8BBCEJIAAvAQAhCyAALwECIQwgBCgC5AEhByAEQQhqIgYgBCgCAEECdGoiBSAFKAIAIAYgBCgCBEECdGooAgBrIgVB/////wdxNgIAIAQgBCgCAEEBaiIKQQAgCkE3Rxs2AgAgBCAEKAIEQQFqIgpBACAKQTdHGzYCBCABIAhqIAtBibR/bCAMQffqfmxqIAlBgOEBbGogByAFQQF0QQ51bEEIdWoiB0GAgIgQaiIFQRJ2QYCAgHBB/wEgB0GAgAhqQYCAgHBIGyAFQYCAgCBJGzoAACAEKALkASEHIAYgBCgCAEECdGoiBSAFKAIAIAYgBCgCBEECdGooAgBrIgZB/////wdxNgIAIAQgBCgCAEEBaiIFQQAgBUE3Rxs2AgAgBCAEKAIEQQFqIgVBACAFQTdHGzYCBCACIAhqIAtBgOEBbCAMQczDfmxqIAlBtFtsaiAHIAZBAXRBDnVsQQh1aiIGQYCAiBBqIglBEnZBgICAcEH/ASAGQYCACGpBgICAcEgbIAlBgICAIEkbOgAAIABBCGohACAIQQFqIgggA0cNAAsLC4MGAQZ/IAVBAk4EQCADQQRqIQkgBUEBdiELA0AgBCAAIAdqIgYtAARBAXRB4M8Cai8BACAGLQAAQQF0QeDPAmovAQBqIAMgBmotAABBAXRB4M8Cai8BAGogBiAJai0AAEEBdEHgzwJqLwEAaiIGQf8DcSIIIAZBB3ZB/B9xIgZB5NMCaigCAGwgBkHg0wJqKAIAQYAEIAhrbGpBQGtBB3Y7AQAgBCABIAdqIgYtAARBAXRB4M8Cai8BACAGLQAAQQF0QeDPAmovAQBqIAMgBmotAABBAXRB4M8Cai8BAGogBiAJai0AAEEBdEHgzwJqLwEAaiIGQf8DcSIIIAZBB3ZB/B9xIgZB5NMCaigCAGwgBkHg0wJqKAIAQYAEIAhrbGpBQGtBB3Y7AQIgBCACIAdqIgYtAARBAXRB4M8Cai8BACAGLQAAQQF0QeDPAmovAQBqIAMgBmotAABBAXRB4M8Cai8BAGogBiAJai0AAEEBdEHgzwJqLwEAaiIGQf8DcSIIIAZBB3ZB/B9xIgZB5NMCaigCAGwgBkHg0wJqKAIAQYAEIAhrbGpBQGtBB3Y7AQQgBEEIaiEEIAdBCGohByAKQQFqIgogC0cNAAsLIAVBAXEEQCAEIAAgB2oiACADai0AAEEBdEHgzwJqLwEAIAAtAABBAXRB4M8Cai8BAGoiAEEBdEH+A3EiBSAAQQZ2QfwPcSIAQeTTAmooAgBsIABB4NMCaigCAEGABCAFa2xqQUBrQQd2OwEAIAQgASAHaiIAIANqLQAAQQF0QeDPAmovAQAgAC0AAEEBdEHgzwJqLwEAaiIAQQF0Qf4DcSIBIABBBnZB/A9xIgBB5NMCaigCAGwgAEHg0wJqKAIAQYAEIAFrbGpBQGtBB3Y7AQIgBCACIAdqIgAgA2otAABBAXRB4M8Cai8BACAALQAAQQF0QeDPAmovAQBqIgBBAXRB/gNxIgEgAEEGdkH8D3EiAEHk0wJqKAIAbCAAQeDTAmooAgBBgAQgAWtsakFAa0EHdjsBBAsL7gwBDX8gBkECTgRAIARBBGohCyAGQQF2IRIDQAJAIAMgCGoiByAEai0AACIJIActAAAiDWogBy0ABCIMaiAHQQRqIARqLQAAIgdqIg9B/AdHQQAgDxtFBEAgASAIaiIHLQAEQQF0QeDPAmovAQAgBy0AAEEBdEHgzwJqLwEAaiAEIAdqLQAAQQF0QeDPAmovAQBqIAcgC2otAABBAXRB4M8Cai8BAGoiB0H/A3EiCSAHQQd2QfwfcSIHQeTTAmooAgBsIAdB4NMCaigCAEGABCAJa2xqQUBrIQ4gACAIaiIHLQAEQQF0QeDPAmovAQAgBy0AAEEBdEHgzwJqLwEAaiAEIAdqLQAAQQF0QeDPAmovAQBqIAcgC2otAABBAXRB4M8Cai8BAGoiB0H/A3EiCSAHQQd2QfwfcSIHQeTTAmooAgBsIAdB4NMCaigCAEGABCAJa2xqQUBrIQogAiAIaiIHLQAEQQF0QeDPAmovAQAgBy0AAEEBdEHgzwJqLwEAaiAEIAdqLQAAQQF0QeDPAmovAQBqIAcgC2otAABBAXRB4M8Cai8BAGoiB0EJdiEJDAELIA9BAnRBkOUAaigCACIRIAEgCGoiCi0ABEEBdEHgzwJqLwEAIAxsIAotAABBAXRB4M8Cai8BACANbGogBCAKai0AAEEBdEHgzwJqLwEAIAlsaiAKIAtqLQAAQQF0QeDPAmovAQAgB2xqbCIKQRF2Qf8DcSIOIApBGHZB/AFxIgpB5NMCaigCAGwgCkHg0wJqKAIAQYAEIA5rbGpBQGshDiAAIAhqIgotAARBAXRB4M8Cai8BACAMbCAKLQAAQQF0QeDPAmovAQAgDWxqIAQgCmotAABBAXRB4M8Cai8BACAJbGogCiALai0AAEEBdEHgzwJqLwEAIAdsaiARbCIKQRF2Qf8DcSITIApBGHZB/AFxIgpB5NMCaigCAGwgCkHg0wJqKAIAQYAEIBNrbGpBQGshCiAMIAIgCGoiDC0ABEEBdEHgzwJqLwEAbCAMLQAAQQF0QeDPAmovAQAgDWxqIAQgDGotAABBAXRB4M8Cai8BACAJbGogCyAMai0AAEEBdEHgzwJqLwEAIAdsaiARbCIHQRp2IQkgB0ERdiEHCyAJQQJ0IglB5NMCaigCACENIAlB4NMCaigCACEJIAUgDzsBBiAFIA5BB3Y7AQIgBSAKQQd2OwEAIAUgDSAHQf8DcSIHbCAJQYAEIAdrbGpBQGtBB3Y7AQQgBUEIaiEFIAhBCGohCCAQQQFqIhAgEkcNAAsLIAZBAXEEQCADIAhqIgYgBGotAAAiAyAGLQAAIgZqIgtBAXQhBwJAIAtB/gNHQQAgCxtFBEAgASAIaiIBIARqLQAAQQF0QeDPAmovAQAgAS0AAEEBdEHgzwJqLwEAaiIBQQF0Qf4DcSIDIAFBBnZB/A9xIgFB5NMCaigCAGwgAUHg0wJqKAIAQYAEIANrbGpBQGshASAAIAhqIgAgBGotAABBAXRB4M8Cai8BACAALQAAQQF0QeDPAmovAQBqIgBBAXRB/gNxIgMgAEEGdkH8D3EiAEHk0wJqKAIAbCAAQeDTAmooAgBBgAQgA2tsakFAayEAIAIgCGoiAiAEai0AAEEBdEHgzwJqLwEAIAItAABBAXRB4M8Cai8BAGoiAkEIdiEEIAJBAXRB/gNxIQgMAQsgB0ECdEGQ5QBqKAIAIgsgASAIaiIBIARqLQAAQQF0QeDPAmovAQAgA2wgAS0AAEEBdEHgzwJqLwEAIAZsamwiAUEQdkH/A3EiCSABQRd2QfwBcSIBQeTTAmooAgBsIAFB4NMCaigCAEGABCAJa2xqQUBrIQEgACAIaiIAIARqLQAAQQF0QeDPAmovAQAgA2wgAC0AAEEBdEHgzwJqLwEAIAZsaiALbCIAQRB2Qf8DcSIJIABBF3ZB/AFxIgBB5NMCaigCAGwgAEHg0wJqKAIAQYAEIAlrbGpBQGshACACIAhqIgIgBGotAABBAXRB4M8Cai8BACADbCACLQAAQQF0QeDPAmovAQAgBmxqIAtsIgJBEHZB/wNxIQggAkEZdkE/cSEECyAEQQJ0IgJB5NMCaigCACEDIAJB4NMCaigCACECIAUgBzsBBiAFIAFBB3Y7AQIgBSAAQQd2OwEAIAUgAyAIbCACQYAEIAhrbGpBQGtBB3Y7AQQLC7ECAgJ/BX4gACgCBCEDIAAoApwBEBcgAEIANwIQIABBADYCnAEgAEIANwIYIABCADcCICAAQQA2AiggA0EDcQRAIABBBDYCXEEADwsCQAJAIAFBAEwNACACQQBMDQAgAawiBkIBfEIBiCIHpyIEQQBMDQAgAqwiBUIBfCIIQgGIp0EASg0BCyAAQQU2AlxBAA8LAkAgA0EddEEfdSABcSIDrCAFfiIJIAUgBn4iBSAHxCAIQgGHfiIGQgGGfHwiB0KAgPz/B1gEQCAHpxAZIgINAQsgAEEBNgJcQQAPCyAAIAM2AiggACAENgIgIAAgATYCHCAAIAI2ApwBIAAgAjYCECAAIAIgBadqIgE2AhQgACABIAanIgJqIgE2AhggCUIAUgRAIAAgASACajYCJAtBAQsyAQJ/IABBrKgCNgIAIAAoAgRBDGsiASABKAIIQQFrIgI2AgggAkEASARAIAEQFwsgAAu7MQMkfw18AX0jAEHQLWsiBiQAQQEhCAJAQQFBrAkQKiIJRQRAIAFBATYCXAwBCyAJIAE2AgQgCSAANgIAQbyqAigCAEEPRwRAQZyqAigCAEEPRwRAQazbAkEQNgIAQajbAkEQNgIAQaTbAkERNgIAQaDbAkESNgIAQZzbAkETNgIAQZjbAkEUNgIAQZTbAkEVNgIAQZDbAkEWNgIAQYzbAkEXNgIAQYjbAkEYNgIAQYTbAkEZNgIAQYDbAkEaNgIAQfzaAkEbNgIAQfjaAkEcNgIAQfTaAkEdNgIAQfDaAkEQNgIAQZyqAkEPNgIAC0Hs2wJBIDYCAEHo2wJBIDYCAEHk2wJBITYCAEHg2wJBIjYCAEHc2wJBIzYCAEHY2wJBJDYCAEHU2wJBJTYCAEHQ2wJBJjYCAEHM2wJBJzYCAEHI2wJBKDYCAEHE2wJBKTYCAEHA2wJBKjYCAEG82wJBKzYCAEG42wJBLDYCAEG02wJBLTYCAEGw2wJBIDYCAEG8qgJBDzYCAAsgACgCCCERIAEoAgghEyABKAIMIRQgBkHQJWpBAEGACBAbGiAJQcQAaiEQAkACQAJAAkAgFEEATARADAELIBNBAEwNACABKAI0IgwoAgBBf3MhBQNAQQAhCANAIAUgDCAIQQJ0aigCACIERwRAAkAgBEG9z9bxAWxBFnYiByAGQdAlamoiBS0AAARAA0AgBkHQBWogB0ECdGooAgAgBEYNAiAHQQFqQf8HcSIHIAZB0CVqaiIFLQAADQALCyAGQdAFaiAHQQJ0aiAENgIAIAVBAToAACANQYACTg0FIA1BAWohDQsgBCEFCyAIQQFqIgggE0cNAAsgDCABKAI4QQJ0aiEMQQAhByAPQQFqIg8gFEcNAAsLA0AgBkHQJWogB2otAAAEQCAQIAtBAnRqIAZB0AVqIAdBAnRqKAIANgIAIAtBAWohCwsgB0EBciIFIAZB0CVqai0AAARAIBAgC0ECdGogBkHQBWogBUECdGooAgA2AgAgC0EBaiELCyAHQQJqIgdBgAhHDQALIAtBgQJIDQELIAlBADYCQEEHIQ0MAQsgCSALNgJAIBAgC0EEQS4QTkEJIQ1BASESIBFFDQAgC0EATA0AQQAhB0EAIQRBACEIA0AgCEEIQRAgECAEQQJ0aigCACIFIAdBgP4DcWtBCHZB/wFxIghBgAFJG0EAIAgbckHAAEGAfyAFQYD+A3IgB0H/gfwHcWsiB0H/AXEiCEGAAUkbQQAgCBtyQQFBAiAHQRB2Qf8BcSIHQYABSRtBACAHG3IhCCAFIQcgBEEBaiIEIAtHDQALIAhBAXQgCHFB/gFxRQ0AQQAhB0EAIQUDQCAHQf+B/AdxIQ8gB0GA/oN4cSEKQX8hByAFIgwhBANAIAQgDCAHIBAgBEECdGooAgAiDUGAgPwHciAKayIIQQh2Qf8BcSIMQYACIAxrIAxBgQFJGyANQYD+A3IgD2siDUH/AXEiDEGAAiAMayAMQYEBSRtqIA1BEHZB/wFxIgxBgAIgDGsgDEGBAUkbakEJbCAIQRh2IgxBgAIgDGsgCEGAgICIeEkbaiIISxshDCAHIAggByAISRshByAEQQFqIgQgC0gNAAsgECAMQQJ0aiIEKAIAIQcgBCAQIAVBAnRqIgQoAgA2AgAgBCAHNgIAIAVBAWoiBSALRw0AC0EJIQ0LIA0gEWshBCABKAIMIRkgASgCCCEaA0AgBCIFQQFqIQQgGkF/IAV0QX9zIgdqIAV2IAcgGWogBXZsQagUSg0ACyAJQQJBCSAFIAVBCU4bIgUgBUECTBsiFzYCJEEEIQsgCUEGQQVBBCARQQRGGyARQQRIGyIFIBcgBSAXSBsiFTYCKAJAAkACQCARRQRAIAZBBEEDIBIbNgLABEEAIQVBASEMQQAhD0EBIQtBACENQQAhCEEBIQQMAQtBASENIAkoAkAiG0ERSCIgIBJxRQRAIAEoAjghFiABKAI0IQ9BDUGACBAqIgpFDQJBACEHAn8gFEEATARAQQAhBEEAIQhBACEMQQAhDUEADAELQQAhBEEAIQhBACEMQQAhDUEAIBNBAEwNABogCkGA2ABqIQwgCkGAyABqIQsgCkGA0ABqISEgCkGAQGshIiAKQYA4aiENIApBgBhqIRwgCkGAKGohHSAKQYAIaiEeIApBgDBqISMgCkGAEGohJCAKQYAgaiElIA8oAgAhByAWQQJ0ISZBACEFA0BBACEEA0AgByEIAkAgDyAEQQJ0Ig5qKAIAIgdBgID8B3IgCEGA/oN4cWsiGEGA/oN4cSInIAdBgP4DciAIQf+B/AdxayIWQf+B/AdxciIIRQ0AIAUEQCAHIAUgDmooAgBGDQELIAogB0EWdkH8B3FqIg4gDigCAEEBajYCACAlIAdBDnZB/AdxaiIOIA4oAgBBAWo2AgAgJCAHQQZ2QfwHcWoiDiAOKAIAQQFqNgIAICMgB0H/AXFBAnRqIg4gDigCAEEBajYCACAeIBhBFnZB/AdxaiIOIA4oAgBBAWo2AgAgHSAIQQ52QfwHcWoiDiAOKAIAQQFqNgIAIBwgJ0EGdkH8B3FqIg4gDigCAEEBajYCACANIBZB/wFxQQJ0aiIOIA4oAgBBAWo2AgAgIiAHQRB2IAdBCHUiDmtB/wFxQQJ0aiIYIBgoAgBBAWo2AgAgISAHIA5rQf8BcUECdGoiDiAOKAIAQQFqNgIAIAsgCEEQdiAIQQh1IghrQf8BcUECdGoiDiAOKAIAQQFqNgIAIAwgFiAIa0H/AXFBAnRqIgggCCgCAEEBajYCACAKIAdBE3YgB2pBp/eXzgNsQRZ2QfwHcWpBgOAAaiIIIAgoAgBBAWo2AgALIARBAWoiBCATRw0ACyAmIA8iBWohDyAfQQFqIh8gFEcNAAsgHigCACEHIA0oAgAhBCAdKAIAIQggDCgCACEMIAsoAgAhDSAcKAIACyEFIAogDEEBajYCgFggCiANQQFqNgKASCAKIAhBAWo2AoAoIAogBEEBajYCgDggCiAFQQFqNgKAGCAKIAdBAWo2AoAIIAoQJyEoIApBgAhqECchKSAKQYAQahAnISwgCkGAGGoQJyEqIApBgCBqECchLSAKQYAoahAnIS4gCkGAMGoQJyEvIApBgDhqECchMCAKQYBAaxAnITEgCkGAyABqECchKyAKQYDQAGoQJyEyIApBgNgAahAnITMgCkGA4ABqECchNCAGIDMgKiApICugoKAgE0F/IBV0QX9zIgVqIBV2IAUgFGogFXZssyI1QwO4kkCUu6AiKzkD6AUgBiAwICogKSAuoKCgIDVDtKtzQJS7oCIpOQPYBSAGIC8gLCAoIC2goKAiKjkD0AUgBiAyICwgKCAxoKCgIig5A+AFQQNBAiApICpjIgUgBkHQBWoiCyAFQQN0cisDACAoZBsiBSAFQQN0IAtqKwMAICtkGyELQQEhCCASBEBBBCALIAZB0AVqIAtBA3RqKwMAIDQgG0EDdLegZBshCwsgCiALQQF0IgdB2OcBai0AAEEKdGohBSAKIAdB1+cBai0AAEEKdGohBwJAA0BBACENIAUgCEECdCIEaigCACAEIAdqKAIAcg0BIAUgBEEEaiIMaigCACAHIAxqKAIAcg0BIAUgBEEIaiIEaigCACAEIAdqKAIAcg0BIAhBA2oiCEGAAkcNAAtBASENCyAKEBcLQQFBAkEBICAbIBtBAEwbIQQCQCARQQZGBEAgACoCBEMAAMhCXARAIAYgCzYCwARBACEFQQEhDAwCCyAGQQM2AogFIAZBAjYC8ARBASEIIAZBATYC2ARBACEMIAZBADYCwAQgEkUEQEEEIQtBACEFQQEhDwwDCyAGQQU2ArgFIAZBBDYCoAVBBiELQQAhBUEAIQ8MAgsgBiALNgLABEEAIQVBASEMIAAqAgRDAACWQmBFDQAgEUEFRw0AAn8gC0EERwRAQQAhD0EBIQtBAAwBCyAGQQU2AtgEQQIhC0EAIQxBACEPQQELIQVBASEIDAELQQAhD0EBIQtBACEICwJAAkAgBARAQQAhBwNAIAZBwARqIAdBA3RqIgpBBEEDIAcbNgIEIAogCDYCCCAHQQFqIgcgBEcNAAsgBiAENgLUBCAMDQIgBEUNAUEAIQcDQCAGQcAEaiAHQQN0aiIKIAg2AiAgCkEEQQMgBxs2AhwgB0EBaiIHIARHDQALDAELIAYgBDYC1AQgDA0BCyAGIAQ2AuwEIAUNAAJAIAQEQEEAIQcDQCAGQcAEaiAHQQN0aiIFIAg2AjggBUEEQQMgBxs2AjQgB0EBaiIHIARHDQALIAYgBDYChAUgBEUNAUEAIQcDQCAGQcAEaiAHQQN0aiIFIAg2AlAgBUEEQQMgBxs2AkwgB0EBaiIHIARHDQALDAELIAYgBDYChAULIAYgBDYCnAUgDw0AAkAgBARAQQAhBwNAIAZBwARqIAdBA3RqIgUgCDYCaCAFQQRBAyAHGzYCZCAHQQFqIgcgBEcNAAsgBiAENgK0BSAERQ0BQQAhBwNAIAZBwARqIAdBA3RqIgUgCDYCgAEgBUEEQQMgBxs2AnwgB0EBaiIHIARHDQALDAELIAYgBDYCtAULIAYgBDYCzAULAkAgCSgCBCIFKAIMIAUoAghsIgVFDQAgBaxCgICAgPz///8/g1AgBUGBgP//AUlxDQBBACEEIAlBADYCpAlBASEIDAILIAkgBUECdBAZIgc2AqQJIAdFDQAgCUHQCGoiB0IANwIAIAlB6AhqIghCADcCACAJQYAJaiIPQgA3AgAgCUHICGpCADcCACAJQagJaiAFNgIAQQAhBCAJQdgIakEANgIAIAlB4AhqQgA3AgAgCUHwCGpBADYCACAJQfgIakIANwIAIAlBiAlqQQA2AgAgCUGgCWpBADYCACAJQZgJaiIKQgA3AgAgCUGQCWpCADcCACAHIAlBzAhqNgIAIAggCUHkCGo2AgAgDyAJQfwIajYCAEEBIQggCUH/ASAFQQFrQRBtIgUgBUH/AUwbQQFqIgU2AsQIIAlB3AhqIAU2AgAgCUH0CGogBTYCACAKIAlBlAlqNgIAIAlBjAlqIAU2AgAgBkIANwMQIAZCADcDCCAGQgA3AwACQEGACBAZIgVFDQAgBiAFNgIMIAYgBTYCCCAGIAVBgAhqNgIQIAAoAlRBAEoEQCALQQF2IQQgDEUEQCAGQewBaiAGQcAEaiAEQWhsIAtBGGxqakEBIAQgBEEBTRtBGGwQGBoLIAYgBDYC/AILIAsgBGsiB0EASgRAIAZBoANqIAZBwARqIARBaGwgC0EYbGoQGBoLIAYgDTYCtAQgBiADNgKcAyAGIAA2AowDIAYgBzYCsAQgBiABNgKQAyABKAJYIQcgBiAJNgKYAyAGIAI2ApQDIAYgBzYCvAQgBARAIAYgDTYCgAMgBiADNgLoASAGIAE2AtwBIAYgADYC2AEgBiAGQRxqQQAgBxs2AogDAkAgAigCDCACKAIIIgxrIgNBgQhJBEAgBSEIDAELAkBBgAwgAyADQYAMTRtBgHhxQYAIaiIEQYCA/P8HTQRAIAQQGSIIDQELQQEhCAwDCyAFEBcgBiAEIAhqNgIQIAYgCDYCDCAGIAg2AggLIAggDCADEBghBSAGIAIoAgA2AgAgBiACKAIENgIEIAIoAhQhBCAGIAMgBWo2AgwgBiAENgIUIAYgBjYC4AFBASEIQQFBrAkQKiIERQRAIAFBATYCXEEAIQQMBAsgBEEANgIMIAQgATYCBCAEIAA2AgBBvKoCKAIAQQ9HBEBBnKoCKAIAQQ9HBEBBrNsCQRA2AgBBqNsCQRA2AgBBpNsCQRE2AgBBoNsCQRI2AgBBnNsCQRM2AgBBmNsCQRQ2AgBBlNsCQRU2AgBBkNsCQRY2AgBBjNsCQRc2AgBBiNsCQRg2AgBBhNsCQRk2AgBBgNsCQRo2AgBB/NoCQRs2AgBB+NoCQRw2AgBB9NoCQR02AgBB8NoCQRA2AgBBnKoCQQ82AgALQezbAkEgNgIAQejbAkEgNgIAQeTbAkEhNgIAQeDbAkEiNgIAQdzbAkEjNgIAQdjbAkEkNgIAQdTbAkElNgIAQdDbAkEmNgIAQczbAkEnNgIAQcjbAkEoNgIAQcTbAkEpNgIAQcDbAkEqNgIAQbzbAkErNgIAQbjbAkEsNgIAQbTbAkEtNgIAQbDbAkEgNgIAQbyqAkEPNgIACwJAIBkgGmwiAEUNACAArEKAgICA/P///z+DUCAAQYGA//8BSXENACAEQQA2AqQJDAQLIAQgAEECdBAZIgM2AqQJIANFBEAMBAsgBEHQCGoiA0IANwIAIARB6AhqIgVCADcCACAEQYAJaiIIQgA3AgAgBEHICGpCADcCACAEQagJaiAANgIAIARB2AhqQQA2AgAgBEHgCGpCADcCACAEQfAIakEANgIAIARB+AhqQgA3AgAgBEGICWpBADYCACAEQaAJakEANgIAIARBmAlqIgxCADcCACAEQZAJakIANwIAIAMgBEHMCGo2AgAgBSAEQeQIajYCACAIIARB/AhqNgIAIARB/wEgAEEBa0EQbSIAIABB/wFMG0EBaiIANgLECCAEQdwIaiAANgIAIARB9AhqIAA2AgAgDCAEQZQJajYCACAEQYwJaiAANgIAIAQgFTYCKCAEIBc2AiQgBCAJKAJANgJAIARBxABqIBBBgAgQGBogBiAENgLkASAHBEAgBkEcaiAHQbwBEBgaCyAGQQA2AoQDIAZB2AFqEFshACAGQYwDahBbIgNBACAAG0UEQCAGQdgBaiAGQYwDaiADGygCrAEhCAwEC0EAIQggBigCDCAGKAIIayAGKAIEQQdqQQN1aiACKAIMIAIoAghrIAIoAgRBB2pBA3VqTw0DIAYgAikCEDcD4AUgBiACKQIINwPYBSAGIAIpAgA3A9AFIAIgBikDEDcCECACIAYpAwg3AgggAiAGKQMANwIAIAYgBikD4AU3AxAgBiAGKQPYBTcDCCAGIAYpA9AFNwMAIAEoAlgiAEUNAyAAIAZBHGpBvAEQGBoMAwtBACEEIAZBjANqEFsEQEEAIQgMAwsgBigCuAQhCAwCCyAGQQE2AhRBACEEDAELQQAhBEEBIQgLIAYoAggQFyAGQgA3AxAgBkIANwMIIAZCADcDACAJKAKkCRAXIAlCADcCpAkgCUHQCGooAgAiAARAIAAgCUHUCGooAgA2AgALIAlB2AhqQQA2AgAgCSAJQcwIaiIANgLQCCAJQdQIaiAAKAIAIgU2AgAgAEEANgIAIAUEQANAIAUoAgAhACAFEBcgCSAANgLUCCAAIgUNAAsLIAlB6AhqKAIAIgAEQCAAIAlB7AhqKAIANgIACyAJQfAIakEANgIAIAkgCUHkCGoiADYC6AggCUHsCGogACgCACIFNgIAIABBADYCACAFBEADQCAFKAIAIQAgBRAXIAkgADYC7AggACIFDQALCyAJQYAJaigCACIABEAgACAJQYQJaigCADYCAAsgCUGICWpBADYCACAJIAlB/AhqIgA2AoAJIAlBhAlqIAAoAgAiBTYCACAAQQA2AgAgBQRAA0AgBSgCACEAIAUQFyAJIAA2AoQJIAAiBQ0ACwsgCUGYCWooAgAiAARAIAAgCUGcCWooAgA2AgALIAlBoAlqQQA2AgAgCSAJQZQJaiIANgKYCSAJQZwJaiAAKAIAIgU2AgAgAEEANgIAIAUEQANAIAUoAgAhACAFEBcgCSAANgKcCSAAIgUNAAsLIAkoAhgQFyAJEBcgBEUNACAEKAKkCRAXIARCADcCpAkgBEHQCGooAgAiAARAIAAgBEHUCGooAgA2AgALIARB2AhqQQA2AgAgBCAEQcwIaiIANgLQCCAEQdQIaiAAKAIAIgU2AgAgAEEANgIAIAUEQANAIAUoAgAhACAFEBcgBCAANgLUCCAAIgUNAAsLIARB6AhqKAIAIgAEQCAAIARB7AhqKAIANgIACyAEQfAIakEANgIAIAQgBEHkCGoiADYC6AggBEHsCGogACgCACIFNgIAIABBADYCACAFBEADQCAFKAIAIQAgBRAXIAQgADYC7AggACIFDQALCyAEQYAJaigCACIABEAgACAEQYQJaigCADYCAAsgBEGICWpBADYCACAEIARB/AhqIgA2AoAJIARBhAlqIAAoAgAiBTYCACAAQQA2AgAgBQRAA0AgBSgCACEAIAUQFyAEIAA2AoQJIAAiBQ0ACwsgBEGYCWooAgAiAARAIAAgBEGcCWooAgA2AgALIARBoAlqQQA2AgAgBCAEQZQJaiIANgKYCSAEQZwJaiAAKAIAIgU2AgAgAEEANgIAIAUEQANAIAUoAgAhACAFEBcgBCAANgKcCSAAIgUNAAsLIAQoAhgQFyAEEBcLIAZB0C1qJAAgCAvIAgEHfwJAIABFDQAgACgCCCEHIAAoAgAEQCAAKAI4IQEgACgCDCECIAAoAjQhAEGUqgIoAgBBD0cEQEGUqgJBDzYCAAsgAkEATA0BIAFBAnQhBSAAQQNqIQMDQEEAIQACQCAHIgFBAEwNAANAIAAgA2otAABB/wFGBEAgAEEEaiEAIAFBAkghBiABQQFrIQEgBkUNAQwCCwtBAQ8LIAMgBWohAyACQQFKIQAgAkEBayECIAANAAsMAQsgACgCJCIDRQ0AIAAoAighBSAAKAIMIQJBlKoCKAIAQQ9HBEBBlKoCQQ82AgALIAJBAEoEQANAIAMhASAHIQADQCAAQQBKBEBBASEEIABBAWshACABLQAAIQYgAUEBaiEBIAZB/wFGDQEMBAsLIAMgBWohAyACQQFKIQAgAkEBayECIAANAAsLQQAhBAsgBAvqBQMDfwF9BX4gACgCBCgCWCIBBEAgASAAQcQIaigCADYCfCABIABBwAhqKAIANgJsIAEgACgCtLABNgIsIAEgAEHEsAFqKAIANgI8IAEgAEHUsAFqKAIANgJMIAEgAEGsDmooAgA2AoABIAEgAEGoDmooAgA2AnAgASAAQbiwAWooAgA2AjAgAUFAayAAQciwAWooAgA2AgAgASAAQdiwAWooAgA2AlAgASAAQZQUaigCADYChAEgASAAQZAUaigCADYCdCABIABBvLABaigCADYCNCABIABBzLABaigCADYCRCABIABB3LABaigCADYCVCABIABB/BlqKAIANgKIASABIABB+BlqKAIANgJ4IAEgAEHAsAFqKAIANgI4IAEgAEHQsAFqKAIANgJIIAEgAEHgsAFqKAIANgJYIAApA4iwASEFQwAAxkIhBCABAn1DAADGQiAAKQOosAEiBlAiAg0AGkMAAMZCIAVQDQAaIAa6RAAAAAAgwO9AoiAFuqMQNUQAAAAAAAAkQKK2CzgCBCAGQgKIIQcgAEGQsAFqKQMAIQgCQCAGQgRUIgMNACAIUA0AIAe6RAAAAAAgwO9AoiAIuqMQNUQAAAAAAAAkQKK2IQQLIAEgBDgCCCAAQZiwAWopAwAhCUMAAMZCIQQgAQJ9QwAAxkIgAw0AGkMAAMZCIAlQDQAaIAe6RAAAAAAgwO9AoiAJuqMQNUQAAAAAAAAkQKK2CzgCDAJAIAZCA34iB0ICVA0AIAUgCHwgCXwiBVANACAHQgGIukQAAAAAIMDvQKIgBbqjEDVEAAAAAAAAJECitiEECyABIAQ4AhBDAADGQiEEAkAgAg0AIABBoLABaikDACIFUA0AIAa6RAAAAAAgwO9AoiAFuqMQNUQAAAAAAAAkQKK2IQQLIAEgBDgCFCABIAAoArCwATYCACABIAAoAuSwATYCGCABIABB6LABaigCADYCHCABIABB7LABaigCADYCIAsL6QECAn8CfiAABEAgACgCDCEBIAAoAgghAiAAKAKcARAXIAAoAqABEBcgAEIANwI0IABCADcCnAEgAEIANwIQIABCADcCGCAAQgA3AiAgAEEANgIoIAAoAgBFBEAgACACIAEQaQ8LIABCADcCNCACQQBKIAFBAEpxRQRAIABBBTYCXEEADwsCQAJAIAGtIAKtfiIDQh98IgRCgICAgPz///8/g0IAUg0AIANC4f/+/wFWDQAgBKdBAnQQGSIBDQELIABBATYCXEEADwsgACACNgI4IAAgATYCoAEgACABQR9qQWBxNgI0C0EBCw8AIAEgACgCAGogAjYCAAsNACABIAAoAgBqKAIACxwAIAAgAUEIIAKnIAJCIIinIAOnIANCIIinEA4LCAAgABBqEBcLXQEBfyAAKAIQIgNFBEAgAEEBNgIkIAAgAjYCGCAAIAE2AhAPCwJAIAEgA0YEQCAAKAIYQQJHDQEgACACNgIYDwsgAEEBOgA2IABBAjYCGCAAIAAoAiRBAWo2AiQLC5oBACAAQQE6ADUCQCAAKAIEIAJHDQAgAEEBOgA0AkAgACgCECICRQRAIABBATYCJCAAIAM2AhggACABNgIQIANBAUcNAiAAKAIwQQFGDQEMAgsgASACRgRAIAAoAhgiAkECRgRAIAAgAzYCGCADIQILIAAoAjBBAUcNAiACQQFGDQEMAgsgACAAKAIkQQFqNgIkCyAAQQE6ADYLC7oCAQR/IwBBQGoiAiQAIAAoAgAiA0EEaygCACEEIANBCGsoAgAhBSACQgA3AhwgAkIANwIkIAJCADcCLCACQgA3AjRBACEDIAJBADYAOyACQgA3AhQgAkH0owI2AhAgAiAANgIMIAIgATYCCCAAIAVqIQACQCAEIAFBABAsBEAgAkEBNgI4IAQgAkEIaiAAIABBAUEAIAQoAgAoAhQRCQAgAEEAIAIoAiBBAUYbIQMMAQsgBCACQQhqIABBAUEAIAQoAgAoAhgRBgACQAJAIAIoAiwOAgABAgsgAigCHEEAIAIoAihBAUYbQQAgAigCJEEBRhtBACACKAIwQQFGGyEDDAELIAIoAiBBAUcEQCACKAIwDQEgAigCJEEBRw0BIAIoAihBAUcNAQsgAigCGCEDCyACQUBrJAAgAwsKACAAIAFBABAsCwMAAQsEACAAC5EBAQV/IwBBgAJrIgUkACACQQJOBEAgASACQQJ0aiIHIAU2AgADQCAHKAIAIAEoAgBBgAIgACAAQYACTxsiBBAYGkEAIQMDQCABIANBAnRqIgYoAgAgASADQQFqIgNBAnRqKAIAIAQQGBogBiAGKAIAIARqNgIAIAIgA0cNAAsgACAEayIADQALCyAFQYACaiQAC0sAIABBAWsiAEEAIABrcUGpzK87bEEbdkGwowJqLAAAIgAEfyAABUEAIAFrIAFxQanMrztsQRt2QbCjAmosAAAiAEEgakEAIAAbCwubBABB5KUCQczeABAUQfClAkHO3ABBAUEBQQAQE0H8pQJBoNwAQQFBgH9B/wAQAkGUpgJBmdwAQQFBgH9B/wAQAkGIpgJBl9wAQQFBAEH/ARACQaCmAkGD2wBBAkGAgH5B//8BEAJBrKYCQfraAEECQQBB//8DEAJBuKYCQavbAEEEQYCAgIB4Qf////8HEAJBxKYCQaLbAEEEQQBBfxACQdCmAkGJ3QBBBEGAgICAeEH/////BxACQdymAkGA3QBBBEEAQX8QAkHopgJBzNsAQoCAgICAgICAgH9C////////////ABBxQfSmAkHL2wBCAEJ/EHFBgKcCQcXbAEEEEAdBjKcCQbfeAEEIEAdBoJ0CQbbdABAIQeidAkHm4gAQCEGwngJBBEGc3QAQBEH8ngJBAkHC3QAQBEHInwJBBEHR3QAQBEHknwJB09wAEBJBjKACQQBBoeIAEAFBtKACQQBBh+MAEAFB3KACQQFBv+IAEAFBhKECQQJBsd8AEAFBrKECQQNB0N8AEAFB1KECQQRB+N8AEAFB/KECQQVBleAAEAFBpKICQQRBrOMAEAFBzKICQQVByuMAEAFBtKACQQBB++AAEAFB3KACQQFB2uAAEAFBhKECQQJBveEAEAFBrKECQQNBm+EAEAFB1KECQQRBgOIAEAFB/KECQQVB3uEAEAFB9KICQQZBu+AAEAFBnKMCQQdB8eMAEAELTQEBfyAAKAIIIgRBAE4EQANAIAEgBEEEdGogASACIANBAWoiAxB8IAEgACgCDEEEdGoiACgCCCIEQQBODQALCyACIAAoAgRqIAM6AAAL/AwCC38EfCAAKAIYIQICQAJAIAFFDQAgAigCNEEASgRAIAJB2ABqIQdBASEGA0BBAUEIIAcgBUEFdCIIaiIEKAIMa3QhAwNAIAMhASAEIAQoAgAiA0EBdSIJNgIAAkAgA0H9AUoNACAEIAlB0JsCai0AADYCACAEIAQoAgRBAXQ2AgQgBCAEKAIMIgNBAWo2AgwgA0EASA0AIAQQGgsgAUEBdiEDIAFBAUsNAAsgBEEANgIMIAQQGiAGIAIgCGooAnRFcSEGIAVBAWoiBSACKAI0SA0ACyAGRQ0BCyACKAIEKAJYBEAgAiAAKQOoAUIHfEIDiD4CtLABIAJBuLABaiAAKQPAAUIHfEIDiD4CACACQbywAWogACkD2AFCB3xCA4g+AgAgAkHAsAFqIAApA/ABQgd8QgOIPgIAIAJBxLABaiAAKQOwAUIHfEIDiD4CACACQciwAWogACkDyAFCB3xCA4g+AgAgAkHMsAFqIAApA+ABQgd8QgOIPgIAIAJB0LABaiAAKQP4AUIHfEIDiD4CACACQdSwAWogACkDuAFCB3xCA4g+AgAgAkHYsAFqIAApA9ABQgd8QgOIPgIAIAJB3LABaiAAKQPoAUIHfEIDiD4CACACQeCwAWogACkDgAJCB3xCA4g+AgALIAAoAhghAiAAKAKYAiIABEAgACsDAERyxFp8CgDwP6IhDUEAIQNBASEBA0AgACABQQJqIgRBA3RqKwMAIg4gACABQQFqIgVBA3RqKwMAIg8gACABQQN0aisDACIQIA0gDSAQYyIGGyINIA0gD2MiBxsiDSANIA5jIggbIQ0gBCAFIAEgAyAGGyAHGyAIGyEDIAFBA2oiAUHAAEcNAAsgAkHECGogAzYCACAAKwOABERyxFp8CgDwP6IhDUEAIQMgAEGABGohBEEBIQEDQCAEIAFBAmoiBUEDdGorAwAiDiAEIAFBAWoiBkEDdGorAwAiDyAEIAFBA3RqKwMAIhAgDSANIBBjIgcbIg0gDSAPYyIIGyINIA0gDmMiCRshDSAFIAYgASADIAcbIAgbIAkbIQMgAUEDaiIBQcAARw0ACyACQawOaiADNgIAIAArA4AIRHLEWnwKAPA/oiENQQAhAyAAQYAIaiEEQQEhAQNAIAQgAUECaiIFQQN0aisDACIOIAQgAUEBaiIGQQN0aisDACIPIAQgAUEDdGorAwAiECANIA0gEGMiBxsiDSANIA9jIggbIg0gDSAOYyIJGyENIAUgBiABIAMgBxsgCBsgCRshAyABQQNqIgFBwABHDQALIAJBlBRqIAM2AgAgACsDgAxEcsRafAoA8D+iIQ1BACEDIABBgAxqIQBBASEBA0AgACABQQJqIgRBA3RqKwMAIg4gACABQQFqIgVBA3RqKwMAIg8gACABQQN0aisDACIQIA0gDSAQYyIGGyINIA0gD2MiBxsiDSANIA5jIggbIQ0gBCAFIAEgAyAGGyAHGyAIGyEDIAFBA2oiAUHAAEcNAAsgAkH8GWogAzYCAEEBDwtBASEDIAIoAgAoAiBBAEwNASACQcQIaigCACIBIAIoAhAiBEEGdCIDQT8gAkHICGooAgAgAi8B+gRsQQN1IgAgAEE/ThtqQaChAWotAAAiAEgEQCACIAA2AsQIIAAhAQsgAkGsDmooAgAiACADQT8gAkGwDmooAgAgAkHiCmovAQBsQQN1IgUgBUE/ThtqQaChAWotAAAiA0gEQCACIAM2AqwOIAMhAAsgAiEMIAEgACAAIAFIGyIDIQogAkGUFGooAgAiASAEQQZ0IgRBPyACQZgUaigCACACQcoQai8BAGxBA3UiACAAQT9OG2pBoKEBai0AACIASARAIAIgADYClBQgACEBCyAKIAEgASADSBsiAyELIAJB/BlqKAIAIgEgBEE/IAJBgBpqKAIAIAJBshZqLwEAbEEDdSIAIABBP04bakGgoQFqLQAAIgBIBEAgAiAANgL8GSAAIQELIAwgCyABIAEgA0gbIgBBACAAQQBKGzYCDEEBDwsgAigCSBAXIAJCADcCUCACQgA3AkggAkFAa0IANwIAIAJCADcCOCACKAI0QQBMBEBBAA8LIAJB2ABqIQRBACEDQQAhAANAIAQgAEEFdGoiAUEQaigCABAXIAFCADcCGCABQgA3AhAgAUIANwIIIAFCADcCACAAQQFqIgAgAigCNEgNAAsLIAMLxAMBBn8gACgCHCEDIAAoAhgiAigCBCIGKAJYBEAgAiACKQOIsAEgACgCCCIBIAAoAgwiBBAvrHw3A4iwASACQZCwAWoiBSAFKQMAIAFBEGogBEEQahBjrHw3AwAgAkGYsAFqIgUgBSkDACABQRhqIARBGGoQY6x8NwMAIAIgAikDqLABQoACfDcDqLABIAIgAigC5LABIAMtAABBA3FFajYC5LABIAJB6LABaiIBIAEoAgAgAy0AAEEDcUEBRmo2AgAgAkHssAFqIgEgASgCACADLQAAQQR2QQFxajYCAAsgBigCVCIBBEAgASAAKAIAIAIoAiggACgCBGxqaiEEQQAhAQJAAkACQAJAAkACQAJAAkAgBigCUEEBaw4HAAECAwQFBgcLIAMtAABBA3EhAQwGCyADLQAAQQV2QQNxIQEMBQsgAiADLQAAQQV2QQNxQegFbGpBwAhqKAIAIQEMBAtB/wEhASADLQAAQQNxQQFHDQMgACgCJC0AACEBDAMLIAMtAABBAnZBA3EhAQwCC0H/ASAAKQOIAiAAKQOQAnxCB3xCA4inIgAgAEH/AU4bIQEMAQsgAy0AASEBCyAEIAE6AAALC84MAQJ/QaTkAEGU2wBBBEEAEBBBpOQAQeHeAEEAEANBpOQAQZ/fAEEBEANBpOQAQf/eAEECEANBpOQAQY/fAEEDEANBvOQAQfDdAEHE5ABBAkHG5ABBAxANQQQQHCIAQQA2AgBBBBAcIgFBADYCAEG85ABB89sAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBBBDYCAEEEEBwiAUEENgIAQbzkAEHO2gBBgKcCQdLkAEEGIABBgKcCQdbkAEEHIAEQAEEEEBwiAEEINgIAQQQQHCIBQQg2AgBBvOQAQcXeAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQQw2AgBBBBAcIgFBDDYCAEG85ABBidsAQaTkAEHJ5ABBCCAAQaTkAEHN5ABBCSABEABBBBAcIgBBEDYCAEEEEBwiAUEQNgIAQbzkAEH73QBBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEEUNgIAQQQQHCIBQRQ2AgBBvOQAQfPeAEGApwJB0uQAQQYgAEGApwJB1uQAQQcgARAAQQQQHCIAQRg2AgBBBBAcIgFBGDYCAEG85ABB1NsAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBBHDYCAEEEEBwiAUEcNgIAQbzkAEHj3ABBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEEgNgIAQQQQHCIBQSA2AgBBvOQAQfDcAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQSQ2AgBBBBAcIgFBJDYCAEG85ABB3dsAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBBKDYCAEEEEBwiAUEoNgIAQbzkAEGr3gBBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEEsNgIAQQQQHCIBQSw2AgBBvOQAQYzcAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQTA2AgBBBBAcIgFBMDYCAEG85ABBtNwAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBBNDYCAEEEEBwiAUE0NgIAQbzkAEHg3QBBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEE4NgIAQQQQHCIBQTg2AgBBvOQAQcjaAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQTw2AgBBBBAcIgFBPDYCAEG85ABB/NsAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBBwAA2AgBBBBAcIgFBwAA2AgBBvOQAQdHeAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQcQANgIAQQQQHCIBQcQANgIAQbzkAEGO3QBBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEHIADYCAEEEEBwiAUHIADYCAEG85ABBgdwAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBBzAA2AgBBBBAcIgFBzAA2AgBBvOQAQa/bAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQdAANgIAQQQQHCIBQdAANgIAQbzkAEGH3gBBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEHYADYCAEEEEBwiAUHYADYCAEG85ABB1toAQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBB3AA2AgBBBBAcIgFB3AA2AgBBvOQAQe7bAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQQQQHCIAQeAANgIAQQQQHCIBQeAANgIAQbzkAEG/2wBBuKYCQcnkAEEEIABBuKYCQc3kAEEFIAEQAEEEEBwiAEHkADYCAEEEEBwiAUHkADYCAEG85ABBmd4AQbimAkHJ5ABBBCAAQbimAkHN5ABBBSABEABBBBAcIgBB6AA2AgBBBBAcIgFB6AA2AgBBvOQAQezaAEG4pgJByeQAQQQgAEG4pgJBzeQAQQUgARAAQbzkABAMQcbcAEEBQdzkAEHg5ABBCkELQQAQBUG+3gBBBUHw5ABBhOUAQQxBDUEAEAULpxwCFn8DfCMAQRBrIgckAEMAAAAAQwAAyEIgASABQwAAyEJeGyABQwAAAABdG7tEAAAAAAAAWUCjIRggACgCACIIKAIcIQYgACgCGCEFAnwgCCgCUARARJqZmZmZmdk/IRogGCAAKAK8GrdEAAAAAADgb0CjIhlEMzMzMzMz6z9kBHxEmpmZmZmZ2T8FRM3MzMzMzOw/IBlEMzMzMzMz07+gRBdddNFFF+2/okTNzMzMzMzsP6AgGUQzMzMzMzPTP2MbCxA0DAELIBhEVVVVVVVV5T+iIBggGKBEAAAAAAAA8L+gIBhEAAAAAAAA6D9jG0RVVVVVVVXVPxA0CyEaAkACQCAFQQBMBEAgACAAQcAIaiIKKAIAIgQ2ArgaDAELIAa3RM3MzMzMzOw/okQAAAAAAABZQKNEAAAAAAAAgL+iIRgDQAJ/RAAAAAAAAPA/IBogGCAAIARB6AVsaiICQbgIaigCALeiRAAAAAAAAPA/oBA0oUQAAAAAAMBfQKIiGZlEAAAAAAAA4EFjBEAgGaoMAQtBgICAgHgLIQMgAkHACGpB/wAgAyADQf8AThsiAkEAIAJBAEobNgIAIARBAWoiBCAFRw0ACyAAIABBwAhqIgooAgAiBDYCuBogBUEDSg0BC0EEIAUiAmtBB3EiCQRAQQAhAwNAIAAgAkHoBWxqQcAIaiAENgIAIAJBAWohAiADQQFqIgMgCUcNAAsLIAVBA2pBB08EQANAIAAgAkHoBWxqIgNBqA5qIAQ2AgAgA0HACGogBDYCACADQZAUaiAENgIAIANB+BlqIAQ2AgAgA0HgH2ogBDYCACADQcglaiAENgIAIANBsCtqIAQ2AgAgA0GYMWogBDYCACACQQhqIgJBBEcNAAsLIAooAgAhBAtBACEKIABBADYCzBogAEIANwLEGiAAQXFBDyAGQWdtIgIgAkEPThsiAiACQXFMGzYC0BogAEF8QQYgACgCwBpBCmxBgAVrQcYAbSAGbEHkAG0iAiACQQZOGyICIAJBfEwbNgLUGiAAQcQIakE/IAgoAiBBBWwiAiAAKAIQQQZ0QaChAWoiA0E/Qf8AIAQgBEH/AE4bIgRBACAEQQBKG0EBdEGwqAFqLwEAQQJ2IgQgBEE/TxtqLQAAbCAAQbwIaigCAEGAAmptIgQgBEE/ThtBACAEQQJOGyIINgIAIAAgCDYCDCAAQawOakE/IAIgA0E/Qf8AIABBqA5qKAIAIgkgCUH/AE4bIgRBACAEQQBKG0EBdEGwqAFqLwEAQQJ2IgQgBEE/TxtqLQAAbCAAQaQOaigCAEGAAmptIgQgBEE/ThtBACAEQQJOGyIMNgIAIABBlBRqQT8gAiADQT9B/wAgAEGQFGooAgAiBCAEQf8AThsiBkEAIAZBAEobQQF0QbCoAWovAQBBAnYiBiAGQT9PG2otAABsIABBjBRqKAIAQYACam0iBiAGQT9OG0EAIAZBAk4bIgs2AgAgAEH8GWpBPyACIANBP0H/ACAAQfgZaigCACIGIAZB/wBOGyIGQQAgBkEAShtBAXRBsKgBai8BAEECdiIGIAZBP08bai0AAGwgAEH0GWooAgBBgAJqbSICIAJBP04bQQAgAkECThs2AgAgACAAKAIAIgIoAihFNgIIIAAgAigCJDYCEAJAIAVBAkgNACAHQbiqASkDADcDCCAHQbCqASkDADcDAEEEIAAoAhgiAiACQQROGyIGQQJIDQAgByAJIABBwAhqIgMoAgBHIAggDEdyIgU2AgRBAkEBIAUbIQICQCAGQQJGDQACQAJAIAMoAgAgBEYEQCALIABBxAhqKAIARg0BCwJAIAUEQAJAIABBqA5qKAIAIARGBEAgCyAAQawOaigCAEYNAQsgByACNgIIDAILIAdBATYCCAwDCyAHIAI2AgggACACQegFbGpBmANqIABB6A5qQegFEBgaCyACQQFqIQIMAQsgB0EANgIICyAGQQNGDQACQCAAKAL4GSIFIABBwAhqKAIARgRAIAAoAvwZIABBxAhqKAIARg0BCwJAAkAgAkEBRg0AAn8CQCAFIABBqA5qKAIARw0AIAAoAvwZIABBrA5qKAIARw0AQQEhAyACQQFLDAELIAJBAkYNASAFIABBkBRqKAIARw0BIAAoAvwZIABBlBRqKAIARw0BQQIhAyACQQJLCyEEIAcgAzYCDCAERQ0BDAMLIAcgAjYCDAsgAkEDRwRAIAAgAkHoBWxqQZgDaiAAQdAUakHoBRAYGgsgAkEBaiECDAELIAdBADYCDAsgAiAGTg0AAkAgACgCLCAAKAIobCIFQQBMDQAgBSIEQQFxBEAgACgCjLEBIAVBAWsiBEECdGoiAyAHIAMtAAAiA0EDdkEMcXItAABBBXRB4ABxIANBnwFxcjoAAAsgBUEBRg0AA0AgACgCjLEBIARBAWsiBUECdGoiAyAHIAMtAAAiA0EDdkEMcXItAABBBXRB4ABxIANBnwFxcjoAACAAKAKMsQEgBEECayIEQQJ0aiIDIAcgAy0AACIDQQN2QQxxci0AAEEFdEHgAHEgA0GfAXFyOgAAIAVBAUsNAAsLIAAgAjYCGCAGIAJBf3NqIQQgAkHoBWwgAGpB0AJrIQUgBiACa0EDcSIGBEBBACEDA0AgACACQegFbGpBmANqIAVB6AUQGBogAkEBaiECIANBAWoiAyAGRw0ACwsgBEEDSQ0AA0AgACACQegFbGoiBEGYA2ogBUHoBRAYGiAEQYAJaiAFQegFEBgaIARB6A5qIAVB6AUQGBogBEHQFGogBUHoBRAYGiACQQRqIQIMAAsACyAAKALwsAFBBE4EQCAAKAIAKAIcIQoLIAAoAhgiC0EASgRAQQAhBANAIAAoAsQaIQMgACAEQegFbGoiAkH/ACACQcAIaigCACIFIAVB/wBOGyIGQQAgBkEAShtBAXRBsKgBai8BADsBmgMgAkGYA2oiBkH/ACADIAVqIgMgA0H/AE4bIgNBACADQQBKG0HAqgFqLQAAOwEAIAJB+ARqIghB/wAgBSAAKALIGmoiAyADQf8AThsiA0EAIANBAEobQcCqAWotAABBAXQ7AQAgAkH/ACAFIAAoAswaaiIDIANB/wBOGyIDQQAgA0EAShtBAXRBwKsBai8BADsB+gQgAkHYBmoiCUH1ACAFIAAoAtAaaiIDIANB9QBOGyIDQQAgA0EAShtBwKoBai0AADsBACACQf8AIAUgACgC1BpqIgUgBUH/AE4bIgVBACAFQQBKG0EBdEGwqAFqLwEAOwHaBiAGQQAQUyEDIAhBARBTIQggCUECEFMhCSACQdwIaiIMIAMgA2wiBUEHdjYCACACQeQIaiINIAMgCmwiDkEFdTYCACACQewIaiIPIAVBB2wiEEEDdTYCACACQdAIaiIRIAggCGwiA0EDbCIINgIAIAJB1AhqIhIgBUEDbCITQQd1NgIAIAJB6AhqIhQgA0ECdjYCACACQfAIaiIVIAkgCWwiCUEBdCIWNgIAIAJB2AhqIhcgCUEDbCIJQQZ1NgIAIBNB/wBMBEAgEkEBNgIACyAIQQBMBEAgEUEBNgIACyAJQT9MBEAgF0EBNgIACyAFQf8ATQRAIAxBATYCAAsgEEEHTARAIA9BATYCAAsgA0EDTQRAIBRBATYCAAsgFkEATARAIBVBATYCAAsgDkEfTARAIA1BATYCAAsgBi8BACEDIAJB+AhqIAVB6AdsrDcDACACQcgIakEANgIAIAJBzAhqIANBFGw2AgAgBEEBaiIEIAtHDQALCyAHQgA3AwggB0IANwMAAkAgACgCLCAAKAIobCICQQBMDQAgACgCjLEBIQVBACEEIAJBAUcEQCACQQFxIQMgAkF+cSECA0AgByAFIARBAnQiBmotAABBA3ZBDHFyIgggCCgCAEEBajYCACAHIAUgBkEEcmotAABBA3ZBDHFyIgYgBigCAEEBajYCACAEQQJqIgQgAkcNAAsgA0UNAQsgByAFIARBAnRqLQAAQQN2QQxxciICIAIoAgBBAWo2AgALIAAoAgQoAlgiAgRAIAIgBykDCDcCZCACIAcpAwA3AlwLIAACfwJAAkAgACgCGEECTgRAQf8BIQNB/wEhBCAHKAIMIgkgBygCCCIGaiIFIAcoAgQiCyAHKAIAIghqIgJqIgoEQCACQf8BbCAKQQJtaiAKbSEECyAAIAQ6ANgaIAIEQCAIQf8BbCACQQJtaiACbSEDCyAAQdkaaiADOgAAQf8BIQIgBQRAIAZB/wFsIAVBAm1qIAVtIQILIABB2hpqIAI6AAAgBEH/AXFB/wFHDQEgA0H/AXFB/wFHDQEgACACQf8BcUH/AUciBTYCHAJAIAVFBEAgACgCLCAAKAIobEEASg0BC0H/ASEDQf8BIQQMAwtBACEEA0AgACgCjLEBIARBAnRqIgIgAi0AAEGfAXE6AAAgBEEBaiIEIAAoAiwgACgCKGxIDQALIAAtANoaIQIgAC0A2RohAyAALQDYGiEEDAILIABBADYCHEEADAILIABBATYCHAsgBEH/AXFBAXRBkIQCai8BACIFIANBf3NB/wFxQQF0QZCEAmovAQBqIAtsIANB/wFxQQF0QZCEAmovAQAgBWogCGxqIARBf3NB/wFxQQF0QZCEAmovAQAiBSACQf8BcUEBdEGQhAJqLwEAaiAGbGogAkF/c0H/AXFBAXRBkIQCai8BACAFaiAJbGoLNgIgIABB2BpqEFUgAEGEsAFqQgA3AgAgAEIANwOosAEgAEGMsAFqQgA3AgAgAEGUsAFqQgA3AgAgAEGcsAFqQQA2AgAgB0EQaiQAC5kNAwl/AX4BfSMAQcACayIJJAACQCAEQQJ0QfDbAmooAgAiC0UEQCAAIQcMAQsgACABIAIgASAHIAsRBgALIAEgAmwhCwJAAkACfyADRQRAQQAhA0EBDAELIAlCADcDGCAJQgA3AxAgCUIANwMIIAtBA3ZBgPj//wFxQYAIaiIDEBkiAEUEQCAJQQE2AhxBACECDAILIAkgADYCFCAJIAA2AhAgCSAAIANqNgIYIAlBJGpBAEGoARAbGiAJIAI2AiwgCSABNgIoIAlBNzYCaCAJIAhBJGo2AnggCUEBNgIgIAlBIGoQbkUEQCAJKAIQIQIMAgsCQCAJKAIsIg5BAEwNACAJKAIoIgBBAEwNACAAQXxxIQ8gAEEDcSEMIAkoAlQhAyAAQQRJIRAgCSgCWEECdCERIAchAANAQQAhAiAQRQRAA0AgAyACQQJ0aiAAIAJqLQAAQQh0NgIAIAMgAkEBciIKQQJ0aiAAIApqLQAAQQh0NgIAIAMgAkECciIKQQJ0aiAAIApqLQAAQQh0NgIAIAMgAkEDciIKQQJ0aiAAIApqLQAAQQh0NgIAIAJBBGoiAiAPRw0ACwtBACEKIAwEQANAIAMgAkECdGogACACai0AAEEIdDYCACACQQFqIQIgCkEBaiIKIAxHDQALCyAAIAFqIQAgAyARaiEDIA1BAWoiDSAORw0ACwsgCUKAgICAEDcC8AEgCUKygICAwAc3AugBIAlCADcC2AEgCUKAgICAwAw3ArgCIAlCgICAgMAANwLgASAJQgA3AowCIAlCADcClAJBACECIAlBADYC+AEgCULkgICAEDcChAIgCUKBgICAEDcC/AEgCUIANwKwAiAJQoCAgIDADDcCpAIgCUIANwKcAiAJQQE2AqwCIAlBATYCzAEgCSAGNgLUASAJIAayQwAAAEGUIhNDAADIQiATIAZBBkYbIAUbOALQASAJQcwBaiAJQSBqIAlBCGpBABBrIQAgCSgCvAEQFyAJKALAARAXIAlCADcCOCAJQUBrQgA3AgAgCUEANgJIIAlCADcCVCAJQgA3ArwBIAlCADcCMCAAIAkoAhxyBEAgCSgCEBAXIAlCADcDGCAJQgA3AxAgCUIANwMIDAILAkAgCSgCFCIKIAkoAhAiAmsiAK0gCSgCDCIDQQdqQQN1rXwiEkKAgICAEFoEQCAJQQE2AhwMAQsgEqchASAJKAIYIgwgAmshBgJAAkAgAiAMRg0AIAEgBksNACACIQEMAQsCQCAGQQNsQQF2IgYgASABIAZJG0GAeHFBgAhqIgZBgID8/wdNBEAgBhAZIgENAQsgCUEBNgIcDAILIAIgCkcEQCABIAIgABAYGgsgAhAXIAkgATYCECAJIAEgBmo2AhggCSAAIAFqIgo2AhQgCSgCDCEDCyADQQBKBEAgCSgCCCECA0AgCSAJKAIUIgBBAWo2AhQgACACOgAAIAkgCSgCCEEIdiICNgIIIAkgCSgCDCIAQQhrNgIMIABBCEoNAAsgCSgCFCEKIAkoAhAhAQtBACEDIAlBADYCDCAKIAFrIQAgASECCyALIANBB2pBA3UgAGoiAU8EQEEBIQMgAiEHIAEhC0EADAELIAIQFyAJQgA3AxggCUIANwMQIAlCADcDCEEAIQNBAQshACAIQv4BNwIEIAhCADcCFCAIQoCAgICAfzcCDCAIQgA3AhwCQAJAAkAgC0EBaiIBBEBBgAggASABQYAITRsiAUGAgPz/B00EQCABEBkiAg0CCyAIQQE2AiALQYAIEBkiAkUEQCAIQQE2AiBBACEDDAMLQQAQFyAIQYAINgIcDAELIAggATYCHAsgCCACNgIUIAIgAyAEQQJ0ciIBQRByIAEgBRs6AAAgCCAIKAIYQQFqIgI2AhhBACEDIAgoAhBBeEcNACACrSALrXwiEkKAgICAEFoEQCAIQQE2AiAMAQsCQCAIKAIcIgQgEqciAU8EQCAIKAIUIQEMAQsCQEGACCAEQQF0IgQgASABIARJGyIBIAFBgAhNGyIEQYCA/P8HTQRAIAQQGSIBDQELIAhBATYCIAwCCyAIKAIUIQMgAgRAIAEgAyACEBgaCyADEBcgCCAENgIcIAggATYCFCAIKAIYIQILIAEgAmogByALEBgaIAggCCgCGCALajYCGEEBIQMLIABFBEAgCSgCEBAXC0EAIQIgAwRAIAgoAiBFIQILIAggCCgCGDYCAAwBCyACEBdBACECCyAJQcACaiQAIAILmScDK38FfAF+IwBBgEBqIgIkAEEAIQECQCAAKAIAIgMoAjgiDkHkAEsNACADKAIwIhxBAUsNACAAKAIEIhUoAgwiECAVKAIIIgtsIhFBgID8/wdLBEAMAQsgAygCCCEdIAMoAjQhEyAREBkiDUUEQAwBCwJAIBBBAEwNACAVKAIoIQUgFSgCJCEBAkAgEEEDcSIGRQRAIBAhBCANIQMMAQsgEEF8cSEEIA0hAwNAIAMgASALEBggC2ohAyABIAVqIQEgDEEBaiIMIAZHDQALCyAQQQRJDQADQCADIAEgCxAYIAtqIAEgBWoiASALEBggC2ogASAFaiIBIAsQGCALaiABIAVqIgEgCxAYIAtqIQMgASAFaiEBIARBBWshBiAEQQRrIQQgBkF+SQ0ACwsCfkIAIA5B4wBKDQAaIA5BxgBNBH8gDkH/AXFBBW5BAmoFIA5BA3RBoARrCyEKQQAhASACQYA4akEAQYAIEBsaIAJBgDBqQQBBgAgQGxogAkGAIGpBAEGAEBAbGiALQQBKIBBBAEpxRQRAIA0QFwwCCwJAIBFFBEBB/wEhBUEAIQQMAQsCQCARQQFGBEBB/wEhBUEAIQRBACEDDAELIBFBAXEhByARQX5xIQxB/wEhBUEAIQNBACEEA0AgAkGAOGoiCSADIA1qLQAAIgFBAnRqIgYgBigCACIPQQFqNgIAIA0gA0EBcmotAAAiBkECdCAJaiIJIAkoAgAiCUEBajYCACAIIAEgASAISBsiCCAGIAYgCEgbIQggBSABIAEgBUobIgEgBiABIAZIGyEFIAlFIAQgD0VqaiEEIANBAmoiAyAMRw0ACyAHRQ0BCyACQYA4aiADIA1qLQAAIgFBAnRqIgMgAygCACIDQQFqNgIAIAggASABIAhIGyEIIAUgASABIAVKGyEFIAQgA0VqIQQLAkAgBCAKTA0AIApBfnEhAyAKQQFrIg+3IS0gCCAFayIGtyEuIAW3IS9BACEBA0AgAkGAIGoiBCABQQN0aiAuIAG3oiAtoyAvoDkDACAEIAFBAXIiBEEDdGogLiAEt6IgLaMgL6A5AwAgAUECaiIBIANHDQALIApBAXEiFgRAIAJBgCBqIAFBA3RqIC4gAbeiIC2jIC+gOQMACyARuEQtQxzr4jYaP6IhMCAFQQJ0IgEgAkGAMGoiBGoiCUEANgIAIAhBAnQgBGogDzYCACADQQRrIRcgBUEBaiEEIAZBAWpBAXEhFCACQYA4aiABaiEYRLGhFirTztJHIS4gCkEDSCEZQQAhDAJAA0AgAkGAEGpBAEGAEBAbGiACQQBBgBAQGyEHQQAhASAIIAUiA0giGkUEQANAIAEgDyABIA9KGyEKIAMiBkEBdLchLSABIQMDQAJAIAogAyIBRgRAIAohAQwBCyAHQYAgaiIDIAFBA3RqKwMAIAMgAUEBaiIDQQN0aisDAKAgLWMNAQsLIAZBAnQiCiAHQYA4amooAgAiA0EASgRAIAFBA3QiEiAHQYAQamoiGyAbKwMAIAMgBmy3oDkDACAHIBJqIhIgEisDACADt6A5AwALIAdBgDBqIApqIAE2AgAgBkEBaiEDIAYgCEcNAAsLAkAgGQ0AQQAhA0EBIQEgD0ECRwRAA0AgByABQQN0IgZqKwMAIi1EAAAAAAAAAABkBEAgB0GAIGogBmogB0GAEGogBmorAwAgLaM5AwALIAcgAUEBakEDdCIGaisDACItRAAAAAAAAAAAZARAIAdBgCBqIAZqIAdBgBBqIAZqKwMAIC2jOQMACyABQQJqIQEgAyAXRyEGIANBAmohAyAGDQALIBZFDQELIAcgAUEDdCIBaisDACItRAAAAAAAAAAAZEUNACAHQYAgaiABaiAHQYAQaiABaisDACAtozkDAAsCQAJAIBpFBEBEAAAAAAAAAAAhLSAFIQEgFARAIC8gB0GAIGogCSgCAEEDdGorAwChIi0gGCgCALeiIC2iRAAAAAAAAAAAoCEtIAQhAQsgBSAIRg0BA0AgAUEBaiIDtyAHQYAgaiIKIANBAnQiBiAHQYAwaiISaigCAEEDdGorAwChIjEgB0GAOGogBmooAgC3oiAxoiABtyASIAFBAnQiBmooAgBBA3QgCmorAwChIjEgB0GAOGogBmooAgC3oiAxoiAtoKAhLSABQQJqIQEgAyAIRw0ACyAuIC2hIDBjDQIgLSEuIAxBAWoiDEEGRw0DDAILIC4gMGNFBEBEAAAAAAAAAAAhLiAMQQFqIgxBBkcNAwtEAAAAAAAAAAAhLQwDCyAuIC2hIDBjDQAgLSEuIAxBAWoiDEEGRw0BCwsgBSEBIBQEQCAHQYAQaiAFagJ/IAdBgCBqIAkoAgBBA3RqKwMARAAAAAAAAOA/oCIuRAAAAAAAAPBBYyAuRAAAAAAAAAAAZnEEQCAuqwwBC0EACzoAACAEIQELIAUgCEYNAANAIAdBgBBqIgUgAWoCfyAHQYAgaiAHQYAwaiABQQJ0aigCAEEDdGorAwBEAAAAAAAA4D+gIi5EAAAAAAAA8EFjIC5EAAAAAAAAAABmcQRAIC6rDAELQQALOgAAIAUgAUEBaiIDagJ/IAdBgCBqIAdBgDBqIANBAnRqKAIAQQN0aisDAEQAAAAAAADgP6AiLkQAAAAAAADwQWMgLkQAAAAAAAAAAGZxBEAgLqsMAQtBAAs6AAAgAUECaiEBIAMgCEcNAAsLIBFFDQBBACEDQQAhASARQQRPBEAgEUF8cSEFA0AgASANaiIEIAQtAAAgB0GAEGpqLQAAOgAAIA0gAUEBcmoiBCAELQAAIAdBgBBqai0AADoAACANIAFBAnJqIgQgBC0AACAHQYAQamotAAA6AAAgDSABQQNyaiIEIAQtAAAgB0GAEGpqLQAAOgAAIAFBBGoiASAFRw0ACwsgEUEDcSIFRQ0AA0AgASANaiIEIAQtAAAgB0GAEGpqLQAAOgAAIAFBAWohASADQQFqIgMgBUcNAAsLIC1EAAAAAAAA8ENjIC1EAAAAAAAAAABmcQRAIC2xDAELQgALITJBuKoCKAIAQQ9HBEBB/NsCQTQ2AgBB+NsCQTU2AgBB9NsCQTY2AgBBuKoCQQ82AgBB8NsCQQA2AgALIA5B5ABIISwgFSgCWCEHAn8CQAJAAkACQAJ/AkACQEEGQQUgE0EBRhtBACATG0EAIBwbDgcBAwMDAwMAAwsgAkGAIGpBAEGAAhAbGkEAIQFBACEPAkAgC0EATA0AIBBBAEwNACALQXxxIQogC0EDcSEGQQAhBSALQQRJIQgDQCANIAUgC2xqIQQgCEUEQANAIAJBgCBqIgMgASAEai0AAGpBAToAACADIAQgAUEBcmotAABqQQE6AAAgAyAEIAFBAnJqLQAAakEBOgAAIAMgBCABQQNyai0AAGpBAToAACABQQRqIgEgCkcNAAsLQQAhAyAGBEADQCABIARqLQAAIAJBgCBqakEBOgAAIAFBAWohASADQQFqIgMgBkcNAAsLQQAhASAFQQFqIgUgEEcNAAsLA0AgDyACQYAgaiIDIAFqLQAAQQBHaiABQQFyIANqLQAAQQBHaiABQQJyIANqLQAAQQBHaiABQQNyIANqLQAAQQBHaiEPIAFBBGoiAUGAAkcNAAtBACEBIA9BEU8EQCACQYAgakEAQYACEBsaQQAhA0EAIQRBACEMQQAhBkEAIQVBACEIQQAhE0EAIQpBACEOQQAhCUEAIRRBACEWQQAhF0EAIRhBACEZQQAhGkEAIRJBACEbAn9BACAQQQRIDQAaQQAgC0EESA0AGiAQQQFrIQggC0EBayEMQQIhDgNAIA0gCyAObGoiBS0AACEDQQIhBgNAIAUgBiALa2oiAUEBay0AACETIAEtAAAhBCAFIAZqIgFBAWstAAAhCiACQYAgaiABLQAAIgEgA2siCSAJQR91IglzIAlrQQJ2Qfz///8DcWpBATYCACABIAprIgkgCUEfdSIJcyAJa0ECdkH8////A3EgAmpBwCBqQQE2AgAgASAEayIJIAlBH3UiCXMgCWtBAnZB/P///wNxIAJqQYAhakEBNgIAIAFB/wEgBCAKaiATayIEQQAgBEEAShsiBCAEQf8BThtrIgQgBEEfdSIEcyAEa0ECdkH8////A3EgAmpBwCFqQQE2AgAgASADQQNsakECakECdiEDIAZBAmoiBiAMSA0ACyAOQQJqIg4gCEgNAAtBD0EAIAIoArwgQQBKGyEbQQ5BACACKAK4IEEAShshHkENQQAgAigCtCBBAEobIR9BDEEAIAIoArAgQQBKGyEgQQtBACACKAKsIEEAShshIUEKQQAgAigCqCBBAEobISJBCUEAIAIoAqQgQQBKGyEjQQdBACACKAKcIEEAShshJUEGQQAgAigCmCBBAEobISZBBUEAIAIoApQgQQBKGyEnQQNBACACKAKMIEEAShshKUEDQQAgAkGMIWooAgBBAEobIQNBDkEAIAJB+CBqKAIAQQBKGyEGQQ1BACACQfQgaigCAEEAShshBUEMQQAgAkHwIGooAgBBAEobIQhBC0EAIAJB7CBqKAIAQQBKGyETQQpBACACQeggaigCAEEAShshCkEJQQAgAkHkIGooAgBBAEobIQ5BB0EAIAJB3CBqKAIAQQBKGyEUQQZBACACQdggaigCAEEAShshFkEFQQAgAkHUIGooAgBBAEobIRdBA0EAIAJBzCBqKAIAQQBKGyEZIAIoAoQgQQBKISsgAigCoCBBAEpBA3QhJCACKAKQIEEASkECdCEoIAIoAoggQQBKQQF0ISogAkGEIWooAgBBAEohDCACQcQgaigCAEEASiESIAJBiCFqKAIAQQBKQQF0IQQgAkHgIGooAgBBAEpBA3QhCSACQdAgaigCAEEASkECdCEYIAJByCBqKAIAQQBKQQF0IRpBD0EAIAJB/CBqKAIAQQBKGwshAUEDQQIgASAGIAUgCCATIAogDiAJIBQgFiAXIBggGSASIBpyampqampqampqampqaiIBIBsgHiAfICAgISAiICMgJCAlICYgJyAoICkgKiArcmpqampqampqampqamoiBUkgAyAEIAxyaiACQZAhaigCAEEASkECdGpBBUEAIAJBlCFqKAIAQQBKG2pBBkEAIAJBmCFqKAIAQQBKG2pBB0EAIAJBnCFqKAIAQQBKG2ogAkGgIWooAgBBAEpBA3RqQQlBACACQaQhaigCAEEAShtqQQpBACACQaghaigCAEEAShtqQQtBACACQawhaigCAEEAShtqQQxBACACQbAhaigCAEEAShtqQQ1BACACQbQhaigCAEEAShtqQQ5BACACQbghaigCAEEAShtqQQ9BACACQbwhaigCAEEAShtqIgMgASAFIAEgBUgbIgFJGyACQcghaigCAEEASkEBdCACQcQhaigCAEEASnJBA0EAIAJBzCFqKAIAQQBKG2ogAkHQIWooAgBBAEpBAnRqQQVBACACQdQhaigCAEEAShtqQQZBACACQdghaigCAEEAShtqQQdBACACQdwhaigCAEEAShtqIAJB4CFqKAIAQQBKQQN0akEJQQAgAkHkIWooAgBBAEobakEKQQAgAkHoIWooAgBBAEobakELQQAgAkHsIWooAgBBAEobakEMQQAgAkHwIWooAgBBAEobakENQQAgAkH0IWooAgBBAEobakEOQQAgAkH4IWooAgBBAEobakEPQQAgAkH8IWooAgBBAEobaiADIAEgASADShtJGyEBCyACQZQgakIANwIAIAJBkCBqQXg2AgAgAkGIIGpCADcCACACQZwgakIANwIAIAJC/////+8fNwKAICACQYQgaiIFIB1BA0ogD0HAAUtyQQEgAXRyIgFBAUYNARoMAwsgAkGUIGpCADcCACACQZAgakF4NgIAIAJBiCBqQgA3AgAgAkGcIGpCADcCACACQv/////vHzcCgCAgAkGEIGoLIQUgDSALIBAgHEEAICwgHUEAIAJBgCBqEIEBIQYMAgsgAkGUIGpCADcCACACQZAgakF4NgIAIAJBiCBqQgA3AgAgAkGcIGpCADcCACACQv/////vHzcCgCAgAkGEIGohBUEPIQELIBEQGSIERQ0BQQAhAwNAQQEhBgJAIAFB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ADYCACABIAEoAgQiBkEBaiIENgIEIAEgAiACKAI0QQFrIARxQQV0akHYAGo2AiAgASACKAKQsQEgBCACKAIwbEECdGo2AiQgASACKAKUsQE2AiggASACKAKMsQEgBCAFbEECdGo2AhwgASACKAKYsQE2AsACIAEgAigCnLEBNgLEAiABKAK8AkEBa0GBf0H/ACAGQQBOGyICOgAAIAEoArgCQQFrIAI6AAAgASgCtAJBAWsgAjoAACABKAK0AiICQoGDhoyYsODAgX83AAAgAkKBg4aMmLDgwIF/NwAIIAEoArgCQoGDhoyYsODAgX83AAAgASgCvAJCgYOGjJiw4MCBfzcAACABQQA2AqABIAEoArACRQ0BIAFBADYCrAIMAQsgASABKAIkQQRqNgIkIAEgASgCHEEEajYCHCABIAEoAihBBGo2AiggASABKALAAkEQajYCwAIgASABKALEAkEQajYCxAILIAEgASgCoAIiAkEBazYCoAIgAkEBSg0AC0EBCyEAIANBgAFqJAAgAAsEAEEBCwsAQbCuAigCABAJCwQAIAALBwAgASgCAAsHACABKAIECwoAIAFBBGsoAgALOAEBfyABKAIEIgIgAHNBAXZB//79+wdxIAAgAnFqIgAgASgCACIBc0EBdkH//v37B3EgACABcWoLHwAgAUEEaygCACIBIABzQQF2Qf/+/fsHcSAAIAFxagscACABKAIAIgEgAHNBAXZB//79+wdxIAAgAXFqCyQAIAEoAgAiACABQQRrKAIAIgFzQQF2Qf/+/fsHcSAAIAFxagshACABKAIEIgAgASgCACIBc0EBdkH//v37B3EgACABcWoLVQECfyABKAIEIgIgASgCACIDc0EBdkH//v37B3EgAiADcWoiAiABQQRrKAIAIgEgAHNBAXZB//79+wdxIAAgAXFqIgBzQQF2Qf/+/fsHcSAAIAJxagv3AQEFfyABKAIAIgQgACAAQf8BcSABQQRrKAIAIgFB/wFxIgJrIgMgA0EfdSIDcyADayAAQRh2IAFBGHYiA2siBSAFQR91IgVzIAVraiAAQQh2Qf8BcSABQQh2Qf8BcSIFayIGIAZBH3UiBnMgBmtqIARBGHYgA2siAyADQR91IgNzIANrIARB/wFxIAJrIgIgAkEfdSICcyACa2ogBEEIdkH/AXEgBWsiAiACQR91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Sw0AIAQoAmRBAUsNACAEKAJoQQJJIQILIAJFBEAgDUEENgJwDAYLAkAgDSgCHCIBQQBKBEAgDSgCICICQQBKDQELIA1BBTYCcAwFCyACQYCAAUkgAUH//wBNcUUEQCANQQU2AnAMBQsgDSgCbCIBBEAgAUEAQbwBEBsaCyAEKAIARQRAAkACQCANKAIUDQAgDSgCJEUNACANKAIoRQ0AIA0oAiwNAQsCQCAEKAJoRQRAIAQoAkQiAkEEcUUNAQsCfyANQRRqIgEoAjQiAkUEQCABQQM2AlxBAAwBCyABQQA2AgQgAkECaiACQQFqIAIgAkEDaiABKAI4QQJ0QwAAAABBASABEFgLDQEMBwsCfyANQRRqIQEgAkECcQR9IAQqAgRDAADIQpUiPiA+lCI+QwAAAL+UID6UQwAAgD+SBUMAAAAACyE+IAEoAjQiAkUEQCABQQM2AlxBAAwBCyABQQA2AgQgAkECaiACQQFqIAIgAkEDaiABKAI4QQJ0ID5BACABEFgLRQ0GCyAEKAJgRQRAQQAhA0EAIQdBACEGIA0oAiAiHUEIbSEPIA0oAhwiCUEIbSESAkAgDSgCFARAIB1BCEgNASAJQQhIDQEgDSgCSCEQA0BBACEDQQEhCANAAn9BASAQIA0oAkwiAiAHbCADakEFdGoiASgCACIVQf///wdLDQAaQQEgASgCBEH///8HSw0AGkEBIAEoAghB////B0sNABpBASABKAIMQf///wdLDQAaQQEgASgCEEH///8HSw0AGkEBIAEoAhRB////B0sNABpBASABKAIYQf///wdLDQAaQQEgASgCHEH///8HSw0AGkEBIAEgAkECdCIMaiICKAIAQf///wdLDQAaQQEgAigCBEH///8HSw0AGkEBIAIoAghB////B0sNABpBASACKAIMQf///wdLDQAaQQEgAigCEEH///8HSw0AGkEBIAIoAhRB////B0sNABpBASACKAIYQf///wdLDQAaQQEgAigCHEH///8HSw0AGkEBIAIgDGoiBSgCAEH///8HSw0AGkEBIAUoAgRB////B0sNABpBASAFKAIIQf///wdLDQAaQQEgBSgCDEH///8HSw0AGkEBIAUoAhBB////B0sNABpBASAFKAIUQf///wdLDQAaQQEgBSgCGEH///8HSw0AGkEBIAUoAhxB////B0sNABpBASAFIAxqIgooAgBB////B0sNABpBASAKKAIEQf///wdLDQAaQQEgCigCCEH///8HSw0AGkEBIAooAgxB////B0sNABpBASAKKAIQQf///wdLDQAaQQEgCigCFEH///8HSw0AGkEBIAooAhhB////B0sNABpBASAKKAIcQf///wdLDQAaQQEgCiAMaiILKAIAQf///wdLDQAaQQEgCygCBEH///8HSw0AGkEBIAsoAghB////B0sNABpBASALKAIMQf///wdLDQAaQQEgCygCEEH///8HSw0AGkEBIAsoAhRB////B0sNABpBASALKAIYQf///wdLDQAaQQEgCygCHEH///8HSw0AGkEBIAsgDGoiDigCAEH///8HSw0AGkEBIA4oAgRB////B0sNABpBASAOKAIIQf///wdLDQAaQQEgDigCDEH///8HSw0AGkEBIA4oAhBB////B0sNABpBASAOKAIUQf///wdLDQAaQQEgDigCGEH///8HSw0AGkEBIA4oAhxB////B0sNABpBASAMIA5qIgkoAgBB////B0sNABpBASAJKAIEQf///wdLDQAaQQEgCSgCCEH///8HSw0AGkEBIAkoAgxB////B0sNABpBASAJKAIQQf///wdLDQAaQQEgCSgCFEH///8HSw0AGkEBIAkoAhhB////B0sNABpBASAJKAIcQf///wdLDQAaQQEgCSAMaiIMKAIAQf///wdLDQAaQQEgDCgCBEH///8HSw0AGkEBIAwoAghB////B0sNABpBASAMKAIMQf///wdLDQAaQQEgDCgCEEH///8HSw0AGkEBIAwoAhRB////B0sNABpBASAMKAIYQf///wdLDQAaQQEgDCgCHEH///8HSw0AGiABIBUgBiAIGyIGNgIcIAEgBjYCGCABIAY2AhQgASAGNgIQIAEgBjYCDCABIAY2AgggASAGNgIEIAEgBjYCACACIAY2AhwgAiAGNgIYIAIgBjYCFCACIAY2AhAgAiAGNgIMIAIgBjYCCCACIAY2AgQgAiAGNgIAIAUgBjYCHCAFIAY2AhggBSAGNgIUIAUgBjYCECAFIAY2AgwgBSAGNgIIIAUgBjYCBCAFIAY2AgAgCiAGNgIcIAogBjYCGCAKIAY2AhQgCiAGNgIQIAogBjYCDCAKIAY2AgggCiAGNgIEIAogBjYCACAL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AQNAIAcgFGotAAAEQCADQQFqIQMgAiAHIBdqLQAAaiECCyAUIAdBAXIiGWotAAAEQCADQQFqIQMgAiAXIBlqLQAAaiECCyAHQQJqIgcgAUcNAAsLAkAgBkUNACAHIBRqLQAARQ0AIANBAWohAyACIAcgF2otAABqIQILIA4gF2ohGSAPIBRqIRhBACEHIAVFBEAgCCAGayEBA0AgByAYai0AAARAIANBAWohAyACIAcgGWotAABqIQILIBggB0EBciIaai0AAARAIANBAWohAyACIBkgGmotAABqIQILIAdBAmoiByABRw0ACwsCQCAGRQ0AIAcgGGotAABFDQAgA0EBaiEDIAIgByAZai0AAGohAgsgDiAZaiEaIA8gGGohHEEAIQcgBUUEQCAIIAZrIQEDQCAHIBxqLQAABEAgA0EBaiEDIAIgByAaai0AAGohAgsgHCAHQQFyIhtqLQAABEAgA0EBaiEDIAIgGiAbai0AAGohAgsgB0ECaiIHIAFHDQALCwJAIAZFDQAgByAcai0AAEUNACADQQFqIQMgAiAHIBpqLQAAaiECCyAOIBpqIRsgDyAcaiEgQQAhByAFRQRAIAggBmshAQNAIAcgIGotAAAEQCADQQFqIQMgAiAHIBtqLQAAaiECCyAgIAdBAXIiKmotAAAEQCADQQFqIQMgAiAbICpqLQAAaiECCyAHQQJqIgcgAUcNAAsLAkAgBkUNACAHICBqLQAARQ0AIANBAWohAyACIAcgG2otAABqIQILIANBAEwNACADIAhBA3RODQAgAiADbSEBQQAhAiAFRQRAIAggBmshAwNAIAIgC2otAABFBEAgAiAKaiABOgAACyALIAJBAXIiB2otAABFBEAgByAKaiABOgAACyACQQJqIgIgA0cNAAsLAkAgBkUNACACIAtqLQAADQAgAiAKaiABOgAAC0EAIQIgBUUEQCAIIAZrIQMDQCACIBBqLQAARQRAIAIgDGogAToAAAsgECACQQFyIgdqLQAARQRAIAcgDGogAToAAAsgAkECaiICIANHDQALCwJAIAZFDQAgAiAQai0AAA0AIAIgDGogAToAAAtBACECIAVFBEAgCCAGayEDA0AgAiAWai0AAEUEQCACIBVqIAE6AAALIBYgAkEBciIHai0AAEUEQCAHIBVqIAE6AAALIAJBAmoiAiADRw0ACwsCQCAGRQ0AIAIgFmotAAANACACIBVqIAE6AAALQQAhAiAFRQRAIAggBmshAwNAIAIgE2otAABFBEAgAiARaiABOgAACyATIAJBAXIiB2otAABFBEAgByARaiABOgAACyACQQJqIgIgA0cNAAsLAkAgBkUNACACIBNqLQAADQAgAiARaiABOgAAC0EAIQIgBUUEQCAIIAZrIQMDQCACIBRqLQAARQRAIAIgF2ogAToAAAsgFCACQQFyIgdqLQAARQRAIAcgF2ogAToAAAsgAkECaiICIANHDQALCwJAIAZFDQAgAiAUai0AAA0AIAIgF2ogAToAAAtBACECIAVFBEAgCCAGayEDA0AgAiAYai0AAEUEQCACIBlqIAE6AAALIBggAkEBciIHai0AAEUEQCAHIBlqIAE6AAALIAJBAmoiAiADRw0ACwsCQCAGRQ0AIAIgGGotAAANACACIBlqIAE6AAALQQAhAiAFRQRAIAggBmshAwNAIAIgHGotAABFBEAgAiAaaiABOgAACyAcIAJBAXIiB2otAABFBEAgByAaaiABOgAACyACQQJqIgIgA0cNAAsLAkAgBkUNACACIBxqLQAADQAgAiAaaiABOgAAC0EAIQIgBUUEQCAIIAZrIQMDQCACICBqLQAARQRAIAIgG2ogAToAAAsgICACQQFyIghqLQAARQRAIAggG2ogAToAAAsgAkECaiICIANHDQALCyAGRQ0AIAIgIGotAAANACACIBtqIAE6AAALICIgJGohIiAhICRqISEgHiAmaiEeIBIgJ2ohEiAlQQhqIiUgHUwNAAsgHUF4cSEDCyADIB1ODQAgHSADayEQQQghAkEAIQECQCAJQQhIDQAgEEEASgRAIBBBA3QhBQNAIAEhAyACIQFBACECIAMgHmoiCiELIAMgEmoiCCEHQQAhDEEAIQMDQCAHLQAABEAgA0EBaiEDIAIgCy0AAGohAgsgBy0AAQRAIANBAWohAyACIAstAAFqIQILIActAAIEQCADQQFqIQMgAiALLQACaiECCyAHLQADBEAgA0EBaiEDIAIgCy0AA2ohAgsgBy0ABARAIANBAWohAyACIAstAARqIQILIActAAUEQCADQQFqIQMgAiALLQAFaiECCyAHLQAGBEAgA0EBaiEDIAIgCy0ABmohAgsgBy0ABwRAIANBAWohAyAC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IQEgBS8B5AINAEENIQEgBS8B4gINAEEMIQEgBS8B4AINAEELIQEgBS8B3gINAEEKIQEgBS8B3AINAEEJIQEgBS8B2gINAEEIIQEgBS8B2AINAEEHIQEgBS8B1gINAEEGIQEgBS8B1AINAEEFIQEgBS8B0gINAEEEIQEgBS8B0AINAEEDIQEgBS8BzgINAEECIQEgBS8BzAINAEEBIQEgBS8BygINAEEAIQEgBS8ByAJFDQELIAUgATYCuCQLIAUgHzYCvCQgBSACIAggBUG0JGoQISIBNgLMByAFIAE2AvgHIAVBfzYCuCQgASAFKALQB2ohCEEPIQECQAJAIAUvAYYDDQBBDiEBIAUvAYQDDQBBDSEBIAUvAYIDDQBBDCEBIAUvAYADDQBBCyEBIAUvAf4CDQBBCiEBIAUvAfwCDQBBCSEBIAUvAfoCDQBBCCEBIAUvAfgCDQBBByEBIAUvAfYCDQBBBiEBIAUvAfQCDQBBBSEBIAUvAfICDQBBBCEBIAUvAfACDQBBAyEBIAUvAe4CDQBBAiEBIAUvAewCDQBBASEBIAUvAeoCDQBBACEBIAUvAegCRQ0BCyAFIAE2ArgkCyAFIB42ArwkIAUgAiAIIAVBtCRqECEiATYC0AcgBSABNgL4ByAFQX82ArgkIAEgBSgC1AdqIQhBDyEBAkACQCAFLwGmAw0AQQ4hASAFLwGkAw0AQQ0hASAFLwGiAw0AQQwhASAFLwGgAw0AQQshASAFLwGeAw0AQQohASAFLwGcAw0AQQkhASAFLwGaAw0AQQghASAFLwGYAw0AQQchASAFLwGWAw0AQQYhASAFLwGUAw0AQQUhASAFLwGSAw0AQQQhASAFLwGQAw0AQQMhASAFLwGOAw0AQQIhASAFLwGMAw0AQQEhASAFLwGKAw0AQQAhASAFLwGIA0UNAQsgBSABNgK4JAsgBSAdNgK8JCAFIAIgCCAFQbQkahAhIgE2AtQHIAUgATYC+AcgBUF/NgK4JCABIAUoAtgHaiEIQQ8hAQJAAkAgBS8BxgMNAEEOIQEgBS8BxAMNAEENIQEgBS8BwgMNAEEMIQEgBS8BwAMNAEELIQEgBS8BvgMNAEEKIQEgBS8BvAMNAEEJIQEgBS8BugMNAEEIIQEgBS8BuAMNAEEHIQEgBS8BtgMNAEEGIQEgBS8BtAMNAEEFIQEgBS8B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/wdNBEAgB0EANgIACyABQQFqIQEgCEEBaiIIIAVHDQALCyADIA0oAkxBAnRqIQMgAkEBawUgAgshASACQQFGDQADQCABIQICQCANKAIcIgVBAEwEQCADIA0oAkxBAnRqIQMMAQtBACEIQQAhASAFQQRPBEAgBUF8cSEGA0AgAyABQQJ0IgdqIgooAgBB////B00EQCAKQQA2AgALIAMgB0EEcmoiCigCAEH///8HTQRAIApBADYCAAsgAyAHQQhyaiIKKAIAQf///wdNBEAgCkEANgIACyADIAdBDHJqIgcoAgBB////B00EQCAHQQA2AgALIAFBBGoiASAGRw0ACwsgBUEDcSIFBEADQCADIAFBAnRqIgcoAgBB////B00EQCAHQQA2AgALIAFBAWohASAIQQFqIgggBUcNAAsLIAMgDSgCTEECdGohAyANKAIcIgVBAEwNAEEAIQhBACEBIAVBBE8EQCAFQXxxIQYDQCADIAFBAnQiB2oiCigCAEH///8HTQRAIApBADYCAAsgAyAHQQRyaiIKKAIAQf///wdNBEAgCkEANgIACyADIAdBCHJqIgooAgBB////B00EQCAKQQA2AgALIAMgB0EMcmoiBygCAEH///8HTQRAIAdBADYCAAsgAUEEaiIBIAZHDQALCyAFQQNxIgVFDQADQCADIAFBAnRqIgcoAgBB////B00EQCAHQQA2AgALIAFBAWohASAIQQFqIgggBUcNAAsLIAJBAmshASADIA0oAkxBAnRqIQMgAkEDa0F+SQ0ACwsLIA0oAkhFBEBBAyEDDAQLIAQoAgwhASANQgA3A8gBIA1CADcD0AEgDUIANwPAAQJAIA0oAiAiCiANKAIcIgtsIAFBA0d0QYB4cUGACGoiAkGAgPz/B00EQCACEBkiAQ0BC0EBIQMgDUEBNgLUAQwDCyANIAE2AswBIA0gATYCyAEgDSABIAJqNgLQASANKAJ0IgEEQEEBIA1BFGogAREAAEUNAgsgDSgCbCIBBEAgAUEAQbwBEBsiAUGAgJiWBDYCFCABQoCAmJaEgIDjwgA3AgwgAUKAgJiWhICA48IANwIECyANKAIgIQEgDUHAAWoiAiANKAIcQQFrQQ4QHSACIAFBAWtBDhAdQQEhAyANKALUAQ0CIA1BwAFqIgEgDUEUahBsQQEQHSABQQBBAxAdIA0oAtQBDQIgDSgCdCIBBEBBBSANQRRqIAERAABFDQILIAQgDUEUaiANQcABakEBEGsiAw0CIA0oAnQiAQRAQdoAIA1BFGogAREAAEUNAgsgDUEUaiEIIwBBIGsiAyQAAkAgDSgCzAEiBSANKALIASIBayIErSANKALEASIHQQdqQQN1rXwiOEKAgICAEFoEQCANQQE2AtQBDAELIDinIQIgDSgC0AEiDiABayEGAkACQCABIA5GDQAgAiAGSw0AIAEhAgwBCwJAIAZBA2xBAXYiBiACIAIgBkkbQYB4cUGACGoiBkGAgPz/B00EQCAGEBkiAg0BCyANQQE2AtQBDAILIAEgBUcEQCACIAEgBBAYGgsgARAXIA0gAiAGajYC0AEgDSACIARqIgU2AswBIA0gAjYCyAEgDSgCxAEhBwsgB0EASgRAIA0oAsABIQEDQCANIA0oAswBIgJBAWo2AswBIAIgAToAACANIA0oAsABQQh2IgE2AsABIA0gDSgCxAEiAkEIazYCxAEgAkEISg0ACyANKALMASEFIA0oAsgBIQILQQAhByANQQA2AsQBIAUgAmshBCACIQELIANBnfwBKQAANwANIANBkPwBKQMANwMAIANBmPwBKQMANwMIIAMgB0EHakEDdSAEaiIFQQFqIgI6ABAgAyACQRh2OgATIAMgAkEQdjoAEkEIIQQgAyACQQh2OgARIAMgBSACQQFxIgdqQQ1qIgI6AAQgAyACQRh2OgAHIAMgAkEQdjoABiADIAJBCHY6AAUCQCADQRUgCCAIKAJIEQIARQ0AIAEgBSAIIAgoAkgRAgBFDQAgBwRAIANBADoAACADQQEgCCAIKAJIEQIARQ0BCyANIAJBCGo2AtwBQQAhBAsgA0EgaiQAIAQiAw0CIA0oAnQiAQRAQeQAIA1BFGogAREAAEUNAgsgDSgCbCIBBEAgASANKALcASICNgKoASABIAIgASgCAGo2AgALIA0oAmgiAUUEQEEAIQMMAwtBACEDIAFBACAKQQ9qQQR1IAtBD2pBBHVsEBsaDAILIA0oArABEBcgDSgCtAEQFyANQgA3AiwgDUIANwI0IA1BADYCPCANQgA3AkggDUIANwKwASANQgA3AiQMBQtBCiEDIA1BCjYCcAsgDSgC1AEhAiANKALIARAXQQEhAUEBIAMgAhsiA0UNAgsgDSADNgJwC0EAIQELIA0oArABEBcgDSgCtAEQFyANQgA3AiwgDUIANwI0IA1BADYCPCANQgA3AkggDUIANwKwASANQgA3AiQgAUUNAEG8rgItAABFBEBBvK4CQQE6AABBsK4CQeHaABAWNgIAQaDhAi0AAEUEQAJ/QQAhAQNAIAFBoNwCai0AAEUEQCABQaDcAmpBAToAACABQQJ0QaDdAmpBADYCAEGk4QIgATYCAEEADAILIAFBAWoiAUGAAUcNAAtBBgsEQBAGAAtBoOECQQE6AAALAkBBoeECLQAARQRAQRwhAQJAQaThAigCACICQf8ASw0AIAJBoNwCai0AAEUNACACQQJ0QaDdAmpBpOECNgIAQQAhAQsgAQ0BQaHhAkEBOgAAC0EMEBkiAUUNACABQQA2AgQgAUEwNgIAIAFBqOECKAIANgIIQajhAiABNgIACwsgDSANKQIEQiCJNwPAASAAQbCuAigCAEEBQYzlACANQcABahAVNgIADAELIABBAjYCAAsgDSgCBBAXIA1B4AFqJAAL0QIBBH8jAEGQAWsiBSQAIAEoAgAiBkHw////B0kEQAJAAkAgBkELTwRAIAZBD3JBAWoiBxAcIQggBSAHQYCAgIB4cjYCiAEgBSAINgKAASAFIAY2AoQBIAYgCGohBwwBCyAFIAY6AIsBIAVBgAFqIgggBmohByAGRQ0BCyAIIAFBBGogBhAYGgsgB0EAOgAAIAVBDGoiASAEQfQAEBgaIAVBjAFqIAVBgAFqIAIgAyABIAARBgAgBSgCjAEQCyAFKAKMASIAEAkgBSwAiwFBAEgEQCAFKAKAARAXCyAFQZABaiQAIAAPC0HYABAZQdAAaiIAQYCqAjYCACAAQayoAjYCAEEZEBwiAUEANgIIIAFCjICAgMABNwIAIAFBDGoiAkGu3QApAAA3AAUgAUGp3QApAAA3AAwgACACNgIEIABB3KgCNgIAIABB/KgCQTEQCgALBgBBgIIECwcAIAARDQALDwAgASAAKAIAaiACOAIACw0AIAEgACgCAGoqAgALBwAgACgCBAsGAEGl3AALFgAgAEUEQEEADwsgAEGEpQIQdUEARwsaACAAIAEoAgggBRAsBEAgASACIAMgBBB0CwunAQAgACABKAIIIAQQLARAAkAgASgCBCACRw0AIAEoAhxBAUYNACABIAM2AhwLDwsCQCAAIAEoAgAgBBAsRQ0AAkAgAiABKAIQRwRAIAEoAhQgAkcNAQsgA0EBRw0BIAFBATYCIA8LIAEgAjYCFCABIAM2AiAgASABKAIoQQFqNgIoAkAgASgCJEEBRw0AIAEoAhhBAkcNACABQQE6ADYLIAFBBDYCLAsLGAAgACABKAIIQQAQLARAIAEgAiADEHMLCzEAIAAgASgCCEEAECwEQCABIAIgAxBzDwsgACgCCCIAIAEgAiADIAAoAgAoAhwRAQALiAIAIAAgASgCCCAEECwEQAJAIAEoAgQgAkcNACABKAIcQQFGDQAgASADNgIcCw8LAkAgACABKAIAIAQQLARAAkAgAiABKAIQRwRAIAEoAhQgAkcNAQsgA0EBRw0CIAFBATYCIA8LIAEgAzYCIAJAIAEoAixBBEYNACABQQA7ATQgACgCCCIAIAEgAiACQQEgBCAAKAIAKAIUEQkAIAEtADUEQCABQQM2AiwgAS0ANEUNAQwDCyABQQQ2AiwLIAEgAjYCFCABIAEoAihBAWo2AiggASgCJEEBRw0BIAEoAhhBAkcNASABQQE6ADYPCyAAKAIIIgAgASACIAMgBCAAKAIAKAIYEQYACws3ACAAIAEoAgggBRAsBEAgASACIAMgBBB0DwsgACgCCCIAIAEgAiADIAQgBSAAKAIAKAIUEQkAC50BAQF/IwBBQGoiAyQAAn9BASAAIAFBABAsDQAaQQAgAUUNABpBACABQaSkAhB1IgFFDQAaIANBDGpBAEE0EBsaIANBATYCOCADQX82AhQgAyAANgIQIAMgATYCCCABIANBCGogAigCAEEBIAEoAgAoAhwRAQAgAygCICIAQQFGBEAgAiADKAIYNgIACyAAQQFGCyEAIANBQGskACAACwsAIAAEQCAAEBcLCzkAA0BBqOECKAIAIgAEQEGo4QIgACgCCDYCACAAKAIEIAAoAgARAwAgABAXDAELC0Gh4QJBADoAAAsOAEH0ABAcQQBB9AAQGwskAQF/QYDcAigCACIABEADQCAAKAIAEQgAIAAoAgQiAA0ACwsLhQEBA38CQCAAKAIEIgIiAEEDcQRAA0AgAC0AAEUNAiAAQQFqIgBBA3ENAAsLA0AgACIBQQRqIQAgASgCACIDQX9zIANBgYKECGtxQYCBgoR4cUUNAAsDQCABIgBBAWohASAALQAADQALCyAAIAJrQQFqIgAQGSIBBH8gASACIAAQGAVBAAsLNQECfwJ/QX8gACgCACICIAEoAgAiA0sNABpBASACIANJDQAaQX9BASAAKAIEIAEoAgRIGwsLEgBBf0EBIAAoAAAgASgAAEkbC2wBAn8gASABIABtIgIgAGxrIQMCQCACQQdKDQAgA0EISg0AIAJBBHRBCHIgA2tBsOYBai0AAEEBag8LAkAgAkEGSg0AIAMgAEEIa0wNACAAIAJBBHRqIANrQcjmAWotAABBAWoPCyABQfgAagvBAgEFfyACQQBKBEADQCADIAdBAnQiBGogACAEaiIGKAIAIghBgID8B3IgASAEaiIFKAIAIgQgBkEEaygCACIGc0EBdkH//v37B3EgBCAGcWoiBEEYdiIGIAYgBUEEaygCACIGQRh2a0ECbcFqIgUgBUF/c0EYdiAFQYACSRtBGHQgBEH/AXEiBSAFIAZB/wFxa0ECbcFqIgUgBUF/c0EYdiAFQYACSRtyIARBEHZB/wFxIgUgBSAGQRB2Qf8BcWtBAm3BaiIFIAVBf3NBGHYgBUGAAkkbQRB0ciAEQQh2Qf8BcSIEIAQgBkEIdkH/AXFrQQJtwWoiBCAEQX9zQRh2IARBgAJJG0EIdHIiBEGA/oN4cWtBgP6DeHEgCEGA/gNyIARB/4H8B3FrQf+B/AdxcjYCACAHQQFqIgcgAkcNAAsLC6kCAQZ/IAJBAEoEQANAIAMgCEECdCIGaiAAIAZqIgQoAgAiCUGAgPwHciAEQQRrKAIAIgRBGHYgASAGaiIHQQRrKAIAIgZBGHZrIAcoAgAiB0EYdmoiBSAFQX9zQRh2IAVBgAJJG0EYdCAEQf8BcSAGQf8BcWsgB0H/AXFqIgUgBUF/c0EYdiAFQYACSRtyIARBEHZB/wFxIAZBEHZB/wFxayAHQRB2Qf8BcWoiBSAFQX9zQRh2IAVBgAJJG0EQdHIgBEEIdkH/AXEgBkEIdkH/AXFrIAdBCHZB/wFxaiIEIARBf3NBGHYgBEGAAkkbQQh0ciIEQYD+g3hxa0GA/oN4cSAJQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAhBAWoiCCACRw0ACwsL3QIBCX8gAkEASgRAA0AgAyAJQQJ0IgZqIAAgBmoiBSgCACILQYCA/AdyIAVBBGsoAgAiBSABIAZqIgQoAgAiBiAFQf8BcSAEQQRrKAIAIgRB/wFxIgxrIgcgB0EfdSIHcyAHayAFQRh2IARBGHYiB2siCCAIQR91IghzIAhraiAFQQh2Qf8BcSAEQQh2Qf8BcSIIayIKIApBH3UiCnMgCmtqIAVBEHZB/wFxIARBEHZB/wFxIgVrIgQgBEEfdSIEcyAEa2ogBkEYdiAHayIEIARBH3UiBHMgBGsgBkH/AXEgDGsiBCAEQR91IgRzIARraiAGQQh2Qf8BcSAIayIEIARBH3UiBHMgBGtqIAZBEHZB/wFxIAVrIgUgBUEfdSIFcyAFa2pLGyIFQYD+g3hxa0GA/oN4cSALQYD+A3IgBUH/gfwHcWtB/4H8B3FyNgIAIAlBAWoiCSACRw0ACwsLvgEBBn8gAkEASgRAA0AgAyAFQQJ0IgRqIAAgBGoiBigCACIIQYCA/AdyIAEgBGoiBCgCBCIHIAQoAgAiCXNBAXZB//79+wdxIAcgCXFqIgcgBEEEaygCACIEIAZBBGsoAgAiBnNBAXZB//79+wdxIAQgBnFqIgRzQQF2Qf/+/fsHcSAEIAdxaiIEQYD+g3hxa0GA/oN4cSAIQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAVBAWoiBSACRw0ACwsLggEBBH8gAkEASgRAA0AgAyAFQQJ0IgRqIAAgBGooAgAiBkGAgPwHciABIARqIgQoAgQiByAEKAIAIgRzQQF2Qf/+/fsHcSAEIAdxaiIEQYD+g3hxa0GA/oN4cSAGQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAVBAWoiBSACRw0ACwsLhQEBBH8gAkEASgRAA0AgAyAFQQJ0IgRqIAAgBGooAgAiBkGAgPwHciABIARqIgQoAgAiByAEQQRrKAIAIgRzQQF2Qf/+/fsHcSAEIAdxaiIEQYD+g3hxa0GA/oN4cSAGQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAVBAWoiBSACRw0ACwsLhQEBBH8gAkEASgRAA0AgAyAFQQJ0IgRqIAAgBGoiBigCACIHQYCA/AdyIAEgBGooAgAiBCAGQQRrKAIAIgZzQQF2Qf/+/fsHcSAEIAZxaiIEQYD+g3hxa0GA/oN4cSAHQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAVBAWoiBSACRw0ACwsLiAEBBH8gAkEASgRAA0AgAyAFQQJ0IgRqIAAgBGoiBigCACIHQYCA/AdyIAEgBGpBBGsoAgAiBCAGQQRrKAIAIgZzQQF2Qf/+/fsHcSAEIAZxaiIEQYD+g3hxa0GA/oN4cSAHQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAVBAWoiBSACRw0ACwsLoQEBBX8gAkEASgRAA0AgAyAGQQJ0IgRqIAAgBGoiBSgCACIHQYCA/AdyIAEgBGoiBCgCBCIIIAVBBGsoAgAiBXNBAXZB//79+wdxIAUgCHFqIgUgBCgCACIEc0EBdkH//v37B3EgBCAFcWoiBEGA/oN4cWtBgP6DeHEgB0GA/gNyIARB/4H8B3FrQf+B/AdxcjYCACAGQQFqIgYgAkcNAAsLC2kBA38gAkEASgRAA0AgAyAFQQJ0IgRqIAAgBGooAgAiBkGAgPwHciABIARqQQRrKAIAIgRBgP6DeHFrQYD+g3hxIAZBgP4DciAEQf+B/Adxa0H/gfwHcXI2AgAgBUEBaiIFIAJHDQALCwtmAQN/IAJBAEoEQANAIAMgBUECdCIEaiAAIARqKAIAIgZBgID8B3IgASAEaigCBCIEQYD+g3hxa0GA/oN4cSAGQYD+A3IgBEH/gfwHcWtB/4H8B3FyNgIAIAVBAWoiBSACRw0ACwsLZgEDfyACQQBKBEADQCADIAVBAnQiBGogACAEaigCACIGQYCA/AdyIAEgBGooAgAiBEGA/oN4cWtBgP6DeHEgBkGA/gNyIARB/4H8B3FrQf+B/AdxcjYCACAFQQFqIgUgAkcNAAsLC2wBAn8gAkEASgRAQQAhAQNAIAMgAUECdCIEaiAAIARqIgQoAgAiBUGAgPwHciAEQQRrKAIAIgRBgP6DeHFrQYD+g3hxIAVBgP4DciAEQf+B/Adxa0H/gfwHcXI2AgAgAUEBaiIBIAJHDQALCwuNAQECfwJAIAJBAEwNAEEAIQEgAkEBRwRAIAJBAXEhBCACQX5xIQUDQCADIAFBAnQiAmogACACaigCAEGAgIAIajYCACADIAJBBHIiAmogACACaigCAEGAgIAIajYCACABQQJqIgEgBUcNAAsgBEUNAQsgAyABQQJ0IgFqIAAgAWooAgBBgICACGo2AgALCwubnQKQAQBBgQgL/yE4+v5CLuY/MGfHk1fzLj0BAAAAAADgv1swUVVVVdU/kEXr////z78RAfEks5nJP5/IBuV1VcW/AAAAAAAA4L93VVVVVVXVP8v9/////8+/DN2VmZmZyT+nRWdVVVXFvzDeRKMkScI/ZT1CpP//v7/K1ioohHG8P/9osEPrmbm/hdCv94KBtz/NRdF1E1K1v5/e4MPwNPc/AJDmeX/M178f6SxqeBP3PwAADcLub9e/oLX6CGDy9j8A4FET4xPXv32MEx+m0fY/AHgoOFu41r/RtMULSbH2PwB4gJBVXda/ugwvM0eR9j8AABh20ALWvyNCIhifcfY/AJCQhsqo1b/ZHqWZT1L2PwBQA1ZDT9W/xCSPqlYz9j8AQGvDN/bUvxTcnWuzFPY/AFCo/aed1L9MXMZSZPb1PwCoiTmSRdS/TyyRtWfY9T8AuLA59O3Tv96QW8u8uvU/AHCPRM6W0794GtnyYZ31PwCgvRceQNO/h1ZGElaA9T8AgEbv4unSv9Nr586XY/U/AOAwOBuU0r+Tf6fiJUf1PwCI2ozFPtK/g0UGQv8q9T8AkCcp4enRv9+9stsiD/U/APhIK22V0b/X3jRHj/P0PwD4uZpnQdG/QCjez0PY9D8AmO+U0O3Qv8ijeMA+vfQ/ABDbGKWa0L+KJeDDf6L0PwC4Y1LmR9C/NITUJAWI9D8A8IZFIuvPvwstGRvObfQ/ALAXdUpHz79UGDnT2VP0PwAwED1EpM6/WoS0RCc69D8AsOlEDQLOv/v4FUG1IPQ/APB3KaJgzb+x9D7aggf0PwCQlQQBwMy/j/5XXY/u8z8AEIlWKSDMv+lMC6DZ1fM/ABCBjReBy78rwRDAYL3zPwDQ08zJ4sq/uNp1KySl8z8AkBIuQEXKvwLQn80ijfM/APAdaHeoyb8ceoTFW3XzPwAwSGltDMm/4jatSc5d8z8AwEWmIHHIv0DUTZh5RvM/ADAUtI/Wx78ky//OXC/zPwBwYjy4PMe/SQ2hdXcY8z8AYDebmqPGv5A5PjfIAfM/AKC3VDELxr9B+JW7TuvyPwAwJHZ9c8W/0akZAgrV8j8AMMKPe9zEvyr9t6j5vvI/AADSUSxGxL+rGwx6HKnyPwAAg7yKsMO/MLUUYHKT8j8AAElrmRvDv/WhV1f6ffI/AECkkFSHwr+/Ox2bs2jyPwCgefi588G/vfWPg51T8j8AoCwlyGDBvzsIyaq3PvI/ACD3V3/OwL+2QKkrASryPwCg/kncPMC/MkHMlnkV8j8AgEu8vVe/v5v80h0gAfI/AEBAlgg3vr8LSE1J9OzxPwBA+T6YF72/aWWPUvXY8T8AoNhOZ/m7v3x+VxEjxfE/AGAvIHncur/pJst0fLHxPwCAKOfDwLm/thosDAGe8T8AwHKzRqa4v71wtnuwivE/AACsswGNt7+2vO8linfxPwAAOEXxdLa/2jFMNY1k8T8AgIdtDl61v91fJ5C5UfE/AOCh3lxItL9M0jKkDj/xPwCgak3ZM7O/2vkQcoss8T8AYMX4eSCyvzG17CgwGvE/ACBimEYOsb+vNITa+wfxPwAA0mps+q+/s2tOD+718D8AQHdKjdqtv86fKl0G5PA/AACF5Oy8q78hpSxjRNLwPwDAEkCJoam/GpjifKfA8D8AwAIzWIinv9E2xoMvr/A/AIDWZ15xpb85E6CY253wPwCAZUmKXKO/3+dSr6uM8D8AQBVk40mhv/soTi+fe/A/AIDrgsBynr8ZjzWMtWrwPwCAUlLxVZq/LPnspe5Z8D8AgIHPYj2Wv5As0c1JSfA/AACqjPsokr+prfDGxjjwPwAA+SB7MYy/qTJ5E2Uo8D8AAKpdNRmEv0hz6ickGPA/AADswgMSeL+VsRQGBAjwPwAAJHkJBGC/Gvom9x/g7z8AAJCE8+9vP3TqYcIcoe8/AAA9NUHchz8umYGwEGPvPwCAwsSjzpM/za3uPPYl7z8AAIkUwZ+bP+cTkQPI6e4/AAARztiwoT+rsct4gK7uPwDAAdBbiqU/mwydohp07j8AgNhAg1ypP7WZCoOROu4/AIBX72onrT9WmmAJ4AHuPwDAmOWYdbA/mLt35QHK7T8AIA3j9VOyPwORfAvyku0/AAA4i90utD/OXPtmrFztPwDAV4dZBrY/nd5eqiwn7T8AAGo1dtq3P80saz5u8uw/AGAcTkOruT8Ceaeibb7sPwBgDbvHeLs/bQg3bSaL7D8AIOcyE0O9PwRYXb2UWOw/AGDecTEKvz+Mn7sztSbsPwBAkSsVZ8A/P+fs7oP16z8AsJKChUfBP8GW23X9xOs/ADDKzW4mwj8oSoYMHpXrPwBQxabXA8M/LD7vxeJl6z8AEDM8w9/DP4uIyWdIN+s/AIB6aza6xD9KMB0hSwnrPwDw0Sg5k8U/fu/yhejb6j8A8BgkzWrGP6I9YDEdr+o/AJBm7PhAxz+nWNM/5oLqPwDwGvXAFcg/i3MJ70BX6j8AgPZUKenIPydLq5AqLOo/AED4Aja7yT/R8pMToAHqPwAALBzti8o/GzzbJJ/X6T8A0AFcUVvLP5CxxwUlruk/AMC8zGcpzD8vzpfyLoXpPwBgSNU19sw/dUuk7rpc6T8AwEY0vcHNPzhI553GNOk/AODPuAGMzj/mUmcvTw3pPwCQF8AJVc8/ndf/jlLm6D8AuB8SbA7QP3wAzJ/Ov+g/ANCTDrhx0D8Ow77awJnoPwBwhp5r1NA/+xcjqid06D8A0EszhzbRPwias6wAT+g/AEgjZw2Y0T9VPmXoSSroPwCAzOD/+NE/YAL0lQEG6D8AaGPXX1nSPymj4GMl4uc/AKgUCTC50j+ttdx3s77nPwBgQxByGNM/wiWXZ6qb5z8AGOxtJnfTP1cGF/IHeec/ADCv+0/V0z8ME9bbylbnPwDgL+PuMtQ/a7ZPAQAQ5j88W0KRbAJ+PJW0TQMAMOY/QV0ASOq/jTx41JQNAFDmP7el1oanf448rW9OBwBw5j9MJVRr6vxhPK4P3/7/j+Y//Q5ZTCd+fLy8xWMHALDmPwHa3EhowYq89sFcHgDQ5j8Rk0mdHD+DPD72Bev/7+Y/Uy3iGgSAfryAl4YOABDnP1J5CXFm/3s8Euln/P8v5z8kh70m4gCMPGoRgd//T+c/0gHxbpECbryQnGcPAHDnP3ScVM1x/Ge8Nch++v+P5z+DBPWewb6BPObCIP7/r+c/ZWTMKRd+cLwAyT/t/8/nPxyLewhygIC8dhom6f/v5z+u+Z1tKMCNPOijnAQAEOg/M0zlUdJ/iTyPLJMXADDoP4HzMLbp/oq8nHMzBgBQ6D+8NWVrv7+JPMaJQiAAcOg/dXsR82W/i7wEefXr/4/oP1fLPaJuAIm83wS8IgCw6D8KS+A43wB9vIobDOX/z+g/BZ//RnEAiLxDjpH8/+/oPzhwetB7gYM8x1/6HgAQ6T8DtN92kT6JPLl7RhMAMOk/dgKYS06AfzxvB+7m/0/pPy5i/9nwfo+80RI83v9v6T+6OCaWqoJwvA2KRfT/j+k/76hkkRuAh7w+Lpjd/6/pPzeTWorgQIe8ZvtJ7f/P6T8A4JvBCM4/PFGc8SAA8Ok/CluIJ6o/irwGsEURABDqP1baWJlI/3Q8+va7BwAw6j8YbSuKq76MPHkdlxAAUOo/MHl43cr+iDxILvUdAHDqP9ur2D12QY+8UjNZHACQ6j8SdsKEAr+OvEs+TyoAsOo/Xz//PAT9abzRHq7X/8/qP7RwkBLnPoK8eARR7v/v6j+j3g7gPgZqPFsNZdv/D+s/uQofOMgGWjxXyqr+/y/rPx08I3QeAXm83LqV2f9P6z+fKoZoEP95vJxlniQAcOs/Pk+G0EX/ijxAFof5/4/rP/nDwpZ3/nw8T8sE0v+v6z/EK/LuJ/9jvEVcQdL/z+s/Ieo77rf/bLzfCWP4/+/rP1wLLpcDQYG8U3a14f8P7D8ZareUZMGLPONX+vH/L+w/7cYwje/+ZLwk5L/c/0/sP3VH7LxoP4S897lU7f9v7D/s4FPwo36EPNWPmev/j+w/8ZL5jQaDczyaISUhALDsPwQOGGSO/Wi8nEaU3f/P7D9y6sccvn6OPHbE/er/7+w//oifrTm+jjwr+JoWABDtP3FauaiRfXU8HfcPDQAw7T/ax3BpkMGJPMQPeer/T+0/DP5YxTcOWLzlh9wuAHDtP0QPwU3WgH+8qoLcIQCQ7T9cXP2Uj3x0vIMCa9j/r+0/fmEhxR1/jDw5R2wpANDtP1Ox/7KeAYg89ZBE5f/v7T+JzFLG0gBuPJT2q83/D+4/0mktIECDf7zdyFLb/y/uP2QIG8rBAHs87xZC8v9P7j9Rq5SwqP9yPBFeiuj/b+4/Wb7vsXP2V7wN/54RAJDuPwHIC16NgIS8RBel3/+v7j+1IEPVBgB4PKF/EhoA0O4/klxWYPgCULzEvLoHAPDuPxHmNV1EQIW8Ao169f8P7z8Fke85MftPvMeK5R4AMO8/VRFz8qyBijyUNIL1/0/vP0PH19RBP4o8a0yp/P9v7z91eJgc9AJivEHE+eH/j+8/S+d39NF9dzx+4+DS/6/vPzGjfJoZAW+8nuR3HADQ7z+xrM5L7oFxPDHD4Pf/7+8/WodwATcFbrxuYGX0/w/wP9oKHEmtfoq8WHqG8/8v8D/gsvzDaX+XvBcN/P3/T/A/W5TLNP6/lzyCTc0DAHDwP8tW5MCDAII86Mvy+f+P8D8adTe+3/9tvGXaDAEAsPA/6ybmrn8/kbw406QBANDwP/efSHn6fYA8/f3a+v/v8D/Aa9ZwBQR3vJb9ugsAEPE/YgtthNSAjjxd9OX6/y/xP+82/WT6v5082ZrVDQBQ8T+uUBJwdwCaPJpVIQ8AcPE/7t7j4vn9jTwmVCf8/4/xP3NyO9wwAJE8WTw9EgCw8T+IAQOAeX+ZPLeeKfj/z/E/Z4yfqzL5ZbwA1Ir0/+/xP+tbp52/f5M8pIaLDAAQ8j8iW/2Ra4CfPANDhQMAMPI/M7+f68L/kzyE9rz//0/yP3IuLn7nAXY82SEp9f9v8j9hDH92u/x/PDw6kxQAkPI/K0ECPMoCcrwTY1UUALDyPwIf8jOCgJK8O1L+6//P8j/y3E84fv+IvJatuAsA8PI/xUEwUFH/hbyv4nr7/w/zP50oXohxAIG8f1+s/v8v8z8Vt7c/Xf+RvFZnpgwAUPM/vYKLIoJ/lTwh9/sRAHDzP8zVDcS6AIA8uS9Z+f+P8z9Rp7ItnT+UvELS3QQAsPM/4Th2cGt/hTxXybL1/8/zPzESvxA6Ano8GLSw6v/v8z+wUrFmbX+YPPSvMhUAEPQ/JIUZXzf4Zzwpi0cXADD0P0NR3HLmAYM8Y7SV5/9P9D9aibK4af+JPOB1BOj/b/Q/VPLCm7HAlbznwW/v/4/0P3IqOvIJQJs8BKe+5f+v9D9FfQ2/t/+UvN4nEBcA0PQ/PWrccWTAmbziPvAPAPD0PxxThQuJf5c80UvcEgAQ9T82pGZxZQRgPHonBRYAMPU/CTIjzs6/lrxMcNvs/0/1P9ehBQVyAom8qVRf7/9v9T8SZMkO5r+bPBIQ5hcAkPU/kO+vgcV+iDySPskDALD1P8AMvwoIQZ+8vBlJHQDQ9T8pRyX7KoGYvIl6uOf/7/U/BGntgLd+lLz+gitlRxVnQAAAAAAAADhDAAD6/kIudr86O568mvcMvb39/////98/PFRVVVVVxT+RKxfPVVWlPxfQpGcREYE/AAAAAAAAyELvOfr+Qi7mPyTEgv+9v84/tfQM1whrrD/MUEbSq7KDP4Q6Tpvg11U/AEGOKgvCEPA/br+IGk87mzw1M/upPfbvP13c2JwTYHG8YYB3Pprs7z/RZocQel6QvIV/bugV4+8/E/ZnNVLSjDx0hRXTsNnvP/qO+SOAzou83vbdKWvQ7z9hyOZhTvdgPMibdRhFx+8/mdMzW+SjkDyD88bKPr7vP217g12mmpc8D4n5bFi17z/87/2SGrWOPPdHciuSrO8/0ZwvcD2+Pjyi0dMy7KPvPwtukIk0A2q8G9P+r2ab7z8OvS8qUlaVvFFbEtABk+8/VepOjO+AULzMMWzAvYrvPxb01bkjyZG84C2prpqC7z+vVVzp49OAPFGOpciYeu8/SJOl6hUbgLx7UX08uHLvPz0y3lXwH4+86o2MOPlq7z+/UxM/jImLPHXLb+tbY+8/JusRdpzZlrzUXASE4FvvP2AvOj737Jo8qrloMYdU7z+dOIbLguePvB3Z/CJQTe8/jcOmREFvijzWjGKIO0bvP30E5LAFeoA8ltx9kUk/7z+UqKjj/Y6WPDhidW56OO8/fUh08hhehzw/prJPzjHvP/LnH5grR4A83XziZUUr7z9eCHE/e7iWvIFj9eHfJO8/MasJbeH3gjzh3h/1nR7vP/q/bxqbIT28kNna0H8Y7z+0CgxygjeLPAsD5KaFEu8/j8vOiZIUbjxWLz6prwzvP7arsE11TYM8FbcxCv4G7z9MdKziAUKGPDHYTPxwAe8/SvjTXTndjzz/FmSyCPzuPwRbjjuAo4a88Z+SX8X27j9oUEvM7UqSvMupOjen8e4/ji1RG/gHmbxm2AVtruzuP9I2lD7o0XG895/lNNvn7j8VG86zGRmZvOWoE8Mt4+4/bUwqp0ifhTwiNBJMpt7uP4ppKHpgEpO8HICsBEXa7j9biRdIj6dYvCou9yEK1u4/G5pJZ5ssfLyXqFDZ9dHuPxGswmDtY0M8LYlhYAjO7j/vZAY7CWaWPFcAHe1Byu4/eQOh2uHMbjzQPMG1osbuPzASDz+O/5M83tPX8CrD7j+wr3q7zpB2PCcqNtXav+4/d+BU670dkzwN3f2ZsrzuP46jcQA0lI+8pyyddrK57j9Jo5PczN6HvEJmz6Latu4/XzgPvcbeeLyCT51WK7TuP/Zce+xGEoa8D5JdyqSx7j+O1/0YBTWTPNontTZHr+4/BZuKL7eYezz9x5fUEq3uPwlUHOLhY5A8KVRI3Qer7j/qxhlQhcc0PLdGWYomqe4/NcBkK+YylDxIIa0Vb6fuP592mWFK5Iy8Cdx2ueGl7j+oTe87xTOMvIVVOrB+pO4/rukriXhThLwgw8w0RqPuP1hYVnjdzpO8JSJVgjii7j9kGX6AqhBXPHOpTNRVoe4/KCJev++zk7zNO39mnqDuP4K5NIetEmq8v9oLdRKg7j/uqW2472djvC8aZTyyn+4/UYjgVD3cgLyElFH5fZ/uP88+Wn5kH3i8dF/s6HWf7j+wfYvASu6GvHSBpUian+4/iuZVHjIZhrzJZ0JW65/uP9PUCV7LnJA8P13eT2mg7j8dpU253DJ7vIcB63MUoe4/a8BnVP3slDwywTAB7aHuP1Vs1qvh62U8Yk7PNvOi7j9Cz7MvxaGIvBIaPlQnpO4/NDc78bZpk7wTzkyZiaXuPx7/GTqEXoC8rccjRhqn7j9uV3LYUNSUvO2SRJvZqO4/AIoOW2etkDyZZorZx6ruP7Tq8MEvt40826AqQuWs7j//58WcYLZlvIxEtRYyr+4/RF/zWYP2ezw2dxWZrrHuP4M9HqcfCZO8xv+RC1u07j8pHmyLuKldvOXFzbA3t+4/WbmQfPkjbLwPUsjLRLruP6r59CJDQ5K8UE7en4K97j9LjmbXbMqFvLoHynDxwO4/J86RK/yvcTyQ8KOCkcTuP7tzCuE10m08IyPjGWPI7j9jImIiBMWHvGXlXXtmzO4/1THi44YcizwzLUrsm9DuPxW7vNPRu5G8XSU+sgPV7j/SMe6cMcyQPFizMBOe2e4/s1pzboRphDy//XlVa97uP7SdjpfN34K8evPTv2vj7j+HM8uSdxqMPK3TWpmf6O4/+tnRSo97kLxmto0pB+7uP7qu3FbZw1W8+xVPuKLz7j9A9qY9DqSQvDpZ5Y1y+e4/NJOtOPTWaLxHXvvydv/uPzWKWGvi7pG8SgahMLAF7z/N3V8K1/90PNLBS5AeDO8/rJiS+vu9kbwJHtdbwhLvP7MMrzCubnM8nFKF3ZsZ7z+U/Z9cMuOOPHrQ/1+rIO8/rFkJ0Y/ghDxL0Vcu8SfvP2caTjivzWM8tecGlG0v7z9oGZJsLGtnPGmQ79wgN+8/0rXMgxiKgLz6w11VCz/vP2/6/z9drY+8fIkHSi1H7z9JqXU4rg2QvPKJDQiHT+8/pwc9poWjdDyHpPvcGFjvPw8iQCCekYK8mIPJFuNg7z+sksHVUFqOPIUy2wPmae8/S2sBrFk6hDxgtAHzIXPvPx8+tAch1YK8X5t7M5d87z/JDUc7uSqJvCmh9RRGhu8/04g6YAS2dDz2P4vnLpDvP3FynVHsxYM8g0zH+1Ga7z/wkdOPEvePvNqQpKKvpO8/fXQj4piujbzxZ44tSK/vPwggqkG8w448J1ph7hu67z8y66nDlCuEPJe6azcrxe8/7oXRMalkijxARW5bdtDvP+3jO+S6N468FL6crf3b7z+dzZFNO4l3PNiQnoHB5+8/icxgQcEFUzzxcY8rwvPvPwA4+v5CLuY/MGfHk1fzLj0AAAAAAADgv2BVVVVVVeW/BgAAAAAA4D9OVVmZmZnpP3qkKVVVVeW/6UVIm1tJ8r/DPyaLKwDwPwAAAAAAoPY/AEHZOgsXyLnygizWv4BWNygktPo8AAAAAACA9j8AQfk6CxcIWL+90dW/IPfg2AilHL0AAAAAAGD2PwBBmTsLF1hFF3d21b9tULbVpGIjvQAAAAAAQPY/AEG5OwsX+C2HrRrVv9VnsJ7khOa8AAAAAAAg9j8AQdk7Cxd4d5VfvtS/4D4pk2kbBL0AAAAAAAD2PwBB+TsLF2Acwoth1L/MhExIL9gTPQAAAAAA4PU/AEGZPAsXqIaGMATUvzoLgu3zQtw8AAAAAADA9T8AQbk8CxdIaVVMptO/YJRRhsaxID0AAAAAAKD1PwBB2TwLF4CYmt1H07+SgMXUTVklPQAAAAAAgPU/AEH5PAsXIOG64ujSv9grt5keeyY9AAAAAABg9T8AQZk9CxeI3hNaidK/P7DPthTKFT0AAAAAAGD1PwBBuT0LF4jeE1qJ0r8/sM+2FMoVPQAAAAAAQPU/AEHZPQsXeM/7QSnSv3baUygkWha9AAAAAAAg9T8AQfk9CxeYacGYyNG/BFTnaLyvH70AAAAAAAD1PwBBmT4LF6irq1xn0b/wqIIzxh8fPQAAAAAA4PQ/AEG5PgsXSK75iwXRv2ZaBf3EqCa9AAAAAADA9D8AQdk+CxeQc+Iko9C/DgP0fu5rDL0AAAAAAKD0PwBB+T4LF9C0lCVA0L9/LfSeuDbwvAAAAAAAoPQ/AEGZPwsX0LSUJUDQv38t9J64NvC8AAAAAACA9D8AQbk/CxdAXm0Yuc+/hzyZqypXDT0AAAAAAGD0PwBB2T8LF2Dcy63wzr8kr4actyYrPQAAAAAAQPQ/AEH5PwsX8CpuByfOvxD/P1RPLxe9AAAAAAAg9D8AQZnAAAsXwE9rIVzNvxtoyruRuiE9AAAAAAAA9D8AQbnAAAsXoJrH94/MvzSEn2hPeSc9AAAAAAAA9D8AQdnAAAsXoJrH94/MvzSEn2hPeSc9AAAAAADg8z8AQfnAAAsXkC10hsLLv4+3izGwThk9AAAAAADA8z8AQZnBAAsXwIBOyfPKv2aQzT9jTro8AAAAAACg8z8AQbnBAAsXsOIfvCPKv+rBRtxkjCW9AAAAAACg8z8AQdnBAAsXsOIfvCPKv+rBRtxkjCW9AAAAAACA8z8AQfnBAAsXUPScWlLJv+PUwQTZ0Sq9AAAAAABg8z8AQZnCAAsX0CBloH/Ivwn623+/vSs9AAAAAABA8z8AQbnCAAsX4BACiavHv1hKU3KQ2ys9AAAAAABA8z8AQdnCAAsX4BACiavHv1hKU3KQ2ys9AAAAAAAg8z8AQfnCAAsX0BnnD9bGv2bisqNq5BC9AAAAAAAA8z8AQZnDAAsXkKdwMP/FvzlQEJ9Dnh69AAAAAAAA8z8AQbnDAAsXkKdwMP/FvzlQEJ9Dnh69AAAAAADg8j8AQdnDAAsXsKHj5SbFv49bB5CL3iC9AAAAAADA8j8AQfnDAAsXgMtsK03Evzx4NWHBDBc9AAAAAADA8j8AQZnEAAsXgMtsK03Evzx4NWHBDBc9AAAAAACg8j8AQbnEAAsXkB4g/HHDvzpUJ02GePE8AAAAAACA8j8AQdnEAAsX8B/4UpXCvwjEcRcwjSS9AAAAAABg8j8AQfnEAAsXYC/VKrfBv5ajERikgC69AAAAAABg8j8AQZnFAAsXYC/VKrfBv5ajERikgC69AAAAAABA8j8AQbnFAAsXkNB8ftfAv/Rb6IiWaQo9AAAAAABA8j8AQdnFAAsXkNB8ftfAv/Rb6IiWaQo9AAAAAAAg8j8AQfnFAAsX4Nsxkey/v/Izo1xUdSW9AAAAAAAA8j8AQZrGAAsWK24HJ76/PADwKiw0Kj0AAAAAAADyPwBBusYACxYrbgcnvr88APAqLDQqPQAAAAAA4PE/AEHZxgALF8Bbj1RevL8Gvl9YVwwdvQAAAAAAwPE/AEH5xgALF+BKOm2Sur/IqlvoNTklPQAAAAAAwPE/AEGZxwALF+BKOm2Sur/IqlvoNTklPQAAAAAAoPE/AEG5xwALF6Ax1kXDuL9oVi9NKXwTPQAAAAAAoPE/AEHZxwALF6Ax1kXDuL9oVi9NKXwTPQAAAAAAgPE/AEH5xwALF2DlitLwtr/aczPJN5cmvQAAAAAAYPE/AEGZyAALFyAGPwcbtb9XXsZhWwIfPQAAAAAAYPE/AEG5yAALFyAGPwcbtb9XXsZhWwIfPQAAAAAAQPE/AEHZyAALF+AbltdBs7/fE/nM2l4sPQAAAAAAQPE/AEH5yAALF+AbltdBs7/fE/nM2l4sPQAAAAAAIPE/AEGZyQALF4Cj7jZlsb8Jo492XnwUPQAAAAAAAPE/AEG5yQALF4ARwDAKr7+RjjaDnlktPQAAAAAAAPE/AEHZyQALF4ARwDAKr7+RjjaDnlktPQAAAAAA4PA/AEH5yQALF4AZcd1Cq79McNbleoIcPQAAAAAA4PA/AEGZygALF4AZcd1Cq79McNbleoIcPQAAAAAAwPA/AEG5ygALF8Ay9lh0p7/uofI0RvwsvQAAAAAAwPA/AEHZygALF8Ay9lh0p7/uofI0RvwsvQAAAAAAoPA/AEH5ygALF8D+uYeeo7+q/ib1twL1PAAAAAAAoPA/AEGZywALF8D+uYeeo7+q/ib1twL1PAAAAAAAgPA/AEG6ywALFngOm4Kfv+QJfnwmgCm9AAAAAACA8D8AQdrLAAsWeA6bgp+/5Al+fCaAKb0AAAAAAGDwPwBB+csACxeA1QcbuZe/Oab6k1SNKL0AAAAAAEDwPwBBmswACxb8sKjAj7+cptP2fB7fvAAAAAAAQPA/AEG6zAALFvywqMCPv5ym0/Z8Ht+8AAAAAAAg8D8AQdrMAAsWEGsq4H+/5EDaDT/iGb0AAAAAACDwPwBB+swACxYQayrgf7/kQNoNP+IZvQAAAAAAAPA/AEGuzQALAvA/AEHNzQALA8DvPwBB2s0ACxaJdRUQgD/oK52Za8cQvQAAAAAAgO8/AEH5zQALF4CTWFYgkD/S9+IGW9wjvQAAAAAAQO8/AEGazgALFskoJUmYPzQMWjK6oCq9AAAAAAAA7z8AQbnOAAsXQOeJXUGgP1PX8VzAEQE9AAAAAADA7j8AQdrOAAsWLtSuZqQ/KP29dXMWLL0AAAAAAIDuPwBB+c4ACxfAnxSqlKg/fSZa0JV5Gb0AAAAAAEDuPwBBmc8ACxfA3c1zy6w/ByjYR/JoGr0AAAAAACDuPwBBuc8ACxfABsAx6q4/ezvJTz4RDr0AAAAAAODtPwBB2c8ACxdgRtE7l7E/m54NVl0yJb0AAAAAAKDtPwBB+c8ACxfg0af1vbM/107bpV7ILD0AAAAAAGDtPwBBmdAACxegl01a6bU/Hh1dPAZpLL0AAAAAAEDtPwBBudAACxfA6grTALc/Mu2dqY0e7DwAAAAAAADtPwBB2dAACxdAWV1eM7k/2ke9OlwRIz0AAAAAAMDsPwBB+dAACxdgrY3Iars/5Wj3K4CQE70AAAAAAKDsPwBBmdEACxdAvAFYiLw/06xaxtFGJj0AAAAAAGDsPwBBudEACxcgCoM5x74/4EXmr2jALb0AAAAAAEDsPwBB2dEACxfg2zmR6L8//QqhT9Y0Jb0AAAAAAADsPwBB+dEACxfgJ4KOF8E/8gctznjvIT0AAAAAAODrPwBBmdIACxfwI34rqsE/NJk4RI6nLD0AAAAAAKDrPwBBudIACxeAhgxh0cI/obSBy2ydAz0AAAAAAIDrPwBB2dIACxeQFbD8ZcM/iXJLI6gvxjwAAAAAAEDrPwBB+dIACxewM4M9kcQ/eLb9VHmDJT0AAAAAACDrPwBBmdMACxewoeTlJ8U/x31p5egzJj0AAAAAAODqPwBBudMACxcQjL5OV8Y/eC48LIvPGT0AAAAAAMDqPwBB2dMACxdwdYsS8MY/4SGc5Y0RJb0AAAAAAKDqPwBB+dMACxdQRIWNicc/BUORcBBmHL0AAAAAAGDqPwBBmtQACxY566++yD/RLOmqVD0HvQAAAAAAQOo/AEG61AALFvfcWlrJP2//oFgo8gc9AAAAAAAA6j8AQdnUAAsX4Io87ZPKP2khVlBDcii9AAAAAADg6T8AQfnUAAsX0FtX2DHLP6rhrE6NNQy9AAAAAADA6T8AQZnVAAsX4Ds4h9DLP7YSVFnESy29AAAAAACg6T8AQbnVAAsXEPDG+2/MP9IrlsVy7PG8AAAAAABg6T8AQdnVAAsXkNSwPbHNPzWwFfcq/yq9AAAAAABA6T8AQfnVAAsXEOf/DlPOPzD0QWAnEsI8AAAAAAAg6T8AQZrWAAsW3eSt9c4/EY67ZRUhyrwAAAAAAADpPwBBudYACxews2wcmc8/MN8MyuzLGz0AAAAAAMDoPwBB2dYACxdYTWA4cdA/kU7tFtuc+DwAAAAAAKDoPwBB+dYACxdgYWctxNA/6eo8FosYJz0AAAAAAIDoPwBBmdcACxfoJ4KOF9E/HPClYw4hLL0AAAAAAGDoPwBBudcACxf4rMtca9E/gRal982aKz0AAAAAAEDoPwBB2dcACxdoWmOZv9E/t71HUe2mLD0AAAAAACDoPwBB+dcACxe4Dm1FFNI/6rpGut6HCj0AAAAAAODnPwBBmdgACxeQ3HzwvtI/9ARQSvqcKj0AAAAAAMDnPwBBudgACxdg0+HxFNM/uDwh03riKL0AAAAAAKDnPwBB2dgACxcQvnZna9M/yHfxsM1uET0AAAAAAIDnPwBB+dgACxcwM3dSwtM/XL0GtlQ7GD0AAAAAAGDnPwBBmdkACxfo1SO0GdQ/neCQ7DbkCD0AAAAAAEDnPwBBudkACxfIccKNcdQ/ddZnCc4nL70AAAAAACDnPwBB2dkACxcwF57gydQ/pNgKG4kgLr0AAAAAAADnPwBB+dkACxegOAeuItU/WcdkgXC+Lj0AAAAAAODmPwBBmdoACxfQyFP3e9U/70Bd7u2tHz0AAAAAAMDmPwBBudoAC6kKYFnfvdXVP9xlpAgqCwq9YWxwaGFfcXVhbGl0eQBsb3dfbWVtb3J5AFVpbnQ4QXJyYXkAdXNlX3NoYXJwX3l1dgB1bnNpZ25lZCBzaG9ydABpbWFnZV9oaW50AFdlYlBJbWFnZUhpbnQAdW5zaWduZWQgaW50AHBhcnRpdGlvbl9saW1pdABleGFjdABmbG9hdAB1aW50NjRfdABzZWdtZW50cwBmaWx0ZXJfc2hhcnBuZXNzAG5lYXJfbG9zc2xlc3MAcGFzcwBwYXJ0aXRpb25zAGF1dG9maWx0ZXIAdW5zaWduZWQgY2hhcgBzdGQ6OmV4Y2VwdGlvbgBhbHBoYV9jb21wcmVzc2lvbgB2ZXJzaW9uAGJvb2wAZW1zY3JpcHRlbjo6dmFsAHNuc19zdHJlbmd0aABmaWx0ZXJfc3RyZW5ndGgAdW5zaWduZWQgbG9uZwBwcmVwcm9jZXNzaW5nAHN0ZDo6d3N0cmluZwBiYXNpY19zdHJpbmcAc3RkOjpzdHJpbmcAc3RkOjp1MTZzdHJpbmcAc3RkOjp1MzJzdHJpbmcAYWxwaGFfZmlsdGVyaW5nAFdlYlBDb25maWcAdGFyZ2V0X3NpemUAZW11bGF0ZV9qcGVnX3NpemUAdXNlX2RlbHRhX3BhbGV0dGUAZmlsdGVyX3R5cGUAZG91YmxlAGVuY29kZQBtZXRob2QAdm9pZABzaG93X2NvbXByZXNzZWQAV0VCUF9ISU5UX0RFRkFVTFQAdGFyZ2V0X1BTTlIAV0VCUF9ISU5UX1BIT1RPAFdFQlBfSElOVF9HUkFQSABXRUJQX0hJTlRfUElDVFVSRQBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxzaG9ydD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgc2hvcnQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGludD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgaW50PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxmbG9hdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dWludDhfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50OF90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50MTZfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50MTZfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dWludDMyX3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGludDMyX3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIGNoYXI+AHN0ZDo6YmFzaWNfc3RyaW5nPHVuc2lnbmVkIGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHNpZ25lZCBjaGFyPgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxsb25nPgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1bnNpZ25lZCBsb25nPgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxkb3VibGU+ADEzV2ViUEltYWdlSGludAAAAACckwAAETIAADEwV2ViUENvbmZpZwAAAACQlAAALDIAAGkAdmkAaWlpAHZpaWkAZmlpAHZpaWYAADiTAABpaQBB8OQAC5Ig5I8AAKCOAAA4kwAAOJMAADwyAABpaWlpaWkAAFyQAAAAAAAAAAAIAAAABACqqgIAAAACAJmZAQBVVQEAkiQBAAAAAQCO4wAAzMwAAC66AACqqgAAiZ0AAEmSAACIiAAAAIAAAHh4AADHcQAAymsAAGZmAACGYQAAF10AAAtZAABVVQAA61EAAMROAADaSwAAJEkAAJ5GAABERAAAEEIAAABAAAAPPgAAPDwAAIM6AADjOAAAWTcAAOU1AACDNAAAMzMAAPMxAADDMAAAoC8AAIsuAACCLQAAhSwAAJMrAACqKgAAyykAAPUoAAAoKAAAYicAAKQmAADtJQAAPCUAAJIkAADuIwAATyMAALYiAAAiIgAAkiEAAAghAACCIAAAACAAAIEfAAAHHwAAkR4AAB4eAACuHQAAQR0AANgcAABxHAAADhwAAKwbAABOGwAA8hoAAJgaAABBGgAA7BkAAJkZAABIGQAA+RgAAKwYAABhGAAAGBgAANAXAACKFwAARRcAAAIXAADBFgAAgRYAAEIWAAAFFgAAyRUAAI4VAABVFQAAHRUAAOUUAACvFAAAehQAAEYUAAAUFAAA4hMAALETAACBEwAAUhMAACMTAAD2EgAAyRIAAJ4SAABzEgAASRIAAB8SAAD3EQAAzxEAAKcRAACBEQAAWxEAADURAAAREQAA7BAAAMkQAACmEAAAhBAAAGIQAABBEAAAIBAAAAAQAADgDwAAwA8AAKIPAACDDwAAZg8AAEgPAAArDwAADw8AAPIOAADXDgAAuw4AAKAOAACGDgAAbA4AAFIOAAA4DgAAHw4AAAcOAADuDQAA1g0AAL4NAACnDQAAkA0AAHkNAABiDQAATA0AADYNAAAgDQAACw0AAPYMAADhDAAAzAwAALgMAACkDAAAkAwAAHwMAABpDAAAVgwAAEMMAAAwDAAAHgwAAAwMAAD6CwAA6AsAANYLAADFCwAAswsAAKILAACSCwAAgQsAAHALAABgCwAAUAsAAEALAAAwCwAAIQsAABELAAACCwAA8woAAOQKAADWCgAAxwoAALgKAACqCgAAnAoAAI4KAACACgAAcgoAAGUKAABXCgAASgoAAD0KAAAwCgAAIwoAABYKAAAKCgAA/QkAAPEJAADkCQAA2AkAAMwJAADACQAAtAkAAKkJAACdCQAAkQkAAIYJAAB7CQAAcAkAAGQJAABaCQAATwkAAEQJAAA5CQAALwkAACQJAAAaCQAADwkAAAUJAAD7CAAA8QgAAOcIAADdCAAA0wgAAMoIAADACAAAtwgAAK0IAACkCAAAmggAAJEIAACICAAAfwgAAHYIAABtCAAAZAgAAFsIAABTCAAASggAAEIIAAA5CAAAMQgAACgIAAAgCAAAGAgAABAIAAAICAAAAAgAAPgHAADwBwAA6AcAAOAHAADYBwAA0QcAAMkHAADBBwAAugcAALMHAACrBwAApAcAAJ0HAACVBwAAjgcAAIcHAACABwAAeQcAAHIHAABrBwAAZAcAAF0HAABXBwAAUAcAAEkHAABDBwAAPAcAADYHAAAvBwAAKQcAACIHAAAcBwAAFgcAAA8HAAAJBwAAAwcAAP0GAAD3BgAA8QYAAOsGAADlBgAA3wYAANkGAADTBgAAzQYAAMgGAADCBgAAvAYAALYGAACxBgAAqwYAAKYGAACgBgAAmwYAAJUGAACQBgAAiwYAAIUGAACABgAAewYAAHUGAABwBgAAawYAAGYGAABhBgAAXAYAAFcGAABSBgAATQYAAEgGAABDBgAAPgYAADkGAAA0BgAALwYAACsGAAAmBgAAIQYAAB0GAAAYBgAAEwYAAA8GAAAKBgAABgYAAAEGAAD9BQAA+AUAAPQFAADvBQAA6wUAAOYFAADiBQAA3gUAANkFAADVBQAA0QUAAM0FAADJBQAAxAUAAMAFAAC8BQAAuAUAALQFAACwBQAArAUAAKgFAACkBQAAoAUAAJwFAACYBQAAlAUAAJAFAACMBQAAiAUAAIUFAACBBQAAfQUAAHkFAAB2BQAAcgUAAG4FAABrBQAAZwUAAGMFAABgBQAAXAUAAFgFAABVBQAAUQUAAE4FAABKBQAARwUAAEMFAABABQAAPAUAADkFAAA2BQAAMgUAAC8FAAArBQAAKAUAACUFAAAiBQAAHgUAABsFAAAYBQAAFAUAABEFAAAOBQAACwUAAAgFAAAFBQAAAQUAAP4EAAD7BAAA+AQAAPUEAADyBAAA7wQAAOwEAADpBAAA5gQAAOMEAADgBAAA3QQAANoEAADXBAAA1AQAANEEAADOBAAAywQAAMgEAADGBAAAwwQAAMAEAAC9BAAAugQAALgEAAC1BAAAsgQAAK8EAACtBAAAqgQAAKcEAACkBAAAogQAAJ8EAACcBAAAmgQAAJcEAACUBAAAkgQAAI8EAACNBAAAigQAAIcEAACFBAAAggQAAIAEAAB9BAAAewQAAHgEAAB2BAAAcwQAAHEEAABuBAAAbAQAAGkEAABnBAAAZQQAAGIEAABgBAAAXQQAAFsEAABZBAAAVgQAAFQEAABSBAAATwQAAE0EAABLBAAASAQAAEYEAABEBAAAQQQAAD8EAAA9BAAAOwQAADkEAAA2BAAANAQAADIEAAAwBAAALQQAACsEAAApBAAAJwQAACUEAAAjBAAAIQQAAB4EAAAcBAAAGgQAABgEAAAWBAAAFAQAABIEAAAQBAAADgQAAAwEAAAKBAAACAQAAAYEAAAEBAAAAgQAAAAEAAD+AwAA/AMAAPoDAAD4AwAA9gMAAPQDAADyAwAA8AMAAO4DAADsAwAA6gMAAOgDAADmAwAA5AMAAOIDAADgAwAA3wMAAN0DAADbAwAA2QMAANcDAADVAwAA0wMAANIDAADQAwAAzgMAAMwDAADKAwAAyQMAAMcDAADFAwAAwwMAAMEDAADAAwAAvgMAALwDAAC6AwAAuQMAALcDAAC1AwAAtAMAALIDAACwAwAArgMAAK0DAACrAwAAqQMAAKgDAACmAwAApAMAAKMDAAChAwAAnwMAAJ4DAACcAwAAmwMAAJkDAACXAwAAlgMAAJQDAACSAwAAkQMAAI8DAACOAwAAjAMAAIsDAACJAwAAhwMAAIYDAACEAwAAgwMAAIEDAACAAwAAfgMAAH0DAAB7AwAAegMAAHgDAAB3AwAAdQMAAHQDAAByAwAAcQMAAG8DAABuAwAAbAMAAGsDAABpAwAAaAMAAGYDAABlAwAAZAMAAGIDAABhAwAAXwMAAF4DAABcAwAAWwMAAFoDAABYAwAAVwMAAFUDAABUAwAAUwMAAFEDAABQAwAATgMAAE0DAABMAwAASgMAAEkDAABIAwAARgMAAEUDAABEAwAAQgMAAEEDAABAAwAAPgMAAD0DAAA8AwAAOgMAADkDAAA4AwAANwMAADUDAAA0AwAAMwMAADEDAAAwAwAALwMAAC4DAAAsAwAAKwMAACoDAAApAwAAJwMAACYDAAAlAwAAJAMAACIDAAAhAwAAIAMAAB8DAAAeAwAAHAMAABsDAAAaAwAAGQMAABcDAAAWAwAAFQMAABQDAAATAwAAEgMAABADAAAPAwAADgMAAA0DAAAMAwAACwMAAAkDAAAIAwAABwMAAAYDAAAFAwAABAMAAAMDAAABAwAAAAMAAP8CAAD+AgAA/QIAAPwCAAD7AgAA+gIAAPgCAAD3AgAA9gIAAPUCAAD0AgAA8wIAAPICAADxAgAA8AIAAO8CAADuAgAA7AIAAOsCAADqAgAA6QIAAOgCAADnAgAA5gIAAOUCAADkAgAA4wIAAOICAADhAgAA4AIAAN8CAADeAgAA3QIAANwCAADbAgAA2gIAANkCAADYAgAA1wIAANYCAADVAgAA1AIAANMCAADSAgAA0QIAANACAADPAgAAzgIAAM0CAADMAgAAywIAAMoCAADJAgAAyAIAAMcCAADGAgAAxQIAAMQCAADDAgAAwgIAAMECAADAAgAAvwIAAL4CAAC9AgAAvAIAALsCAAC7AgAAugIAALkCAAC4AgAAtwIAALYCAAC1AgAAtAIAALMCAACyAgAAsQIAALACAACwAgAArwIAAK4CAACtAgAArAIAAKsCAACqAgAAqQIAAKgCAACoAgAApwIAAKYCAAClAgAApAIAAKMCAACiAgAAoQIAAKECAACgAgAAnwIAAJ4CAACdAgAAnAIAAJsCAACbAgAAmgIAAJkCAACYAgAAlwIAAJYCAACVAgAAlQIAAJQCAACTAgAAkgIAAJECAACRAgAAkAIAAI8CAACOAgAAjQIAAIwCAACMAgAAiwIAAIoCAACJAgAAiAIAAIgCAACHAgAAhgIAAIUCAACEAgAAhAIAAIMCAACCAgAAgQIAAIACAACAAgAAfwIAAH4CAAB9AgAAfQIAAHwCAAB7AgAAegIAAHkCAAB5AgAAeAIAAHcCAAB2AgAAdgIAAHUCAAB0AgAAcwIAAHMCAAByAgAAcQIAAHACAABwAgAAbwIAAG4CAABtAgAAbQIAAGwCAABrAgAAagIAAGoCAABpAgAAaAIAAGgCAABnAgAAZgIAAGUCAABlAgAAZAIAAGMCAABjAgAAYgIAAGECAABgAgAAYAIAAF8CAABeAgAAXgIAAF0CAABcAgAAXAIAAFsCAABaAgAAWQIAAFkCAABYAgAAVwIAAFcCAABWAgAAVQIAAFUCAABUAgAAUwIAAFMCAABSAgAAUQIAAFECAABQAgAATwIAAE8CAABOAgAATQIAAE0CAABMAgAASwIAAEsCAABKAgAASQIAAEkCAABIAgAARwIAAEcCAABGAgAARQIAAEUCAABEAgAAQwIAAEMCAABCAgAAQgIAAEECAABAAgAAQAIAAD8CAAA+AgAAPgIAAD0CAAA8AgAAPAIAADsCAAA7AgAAOgIAADkCAAA5AgAAOAIAADgCAAA3AgAANgIAADYCAAA1AgAANAIAADQCAAAzAgAAMwIAADICAAAxAgAAMQIAADACAAAwAgAALwIAAC4CAAAuAgAALQIAAC0CAAAsAgAAKwIAACsCAAAqAgAAKgIAACkCAAApAgAAKAIAACcCAAAnAgAAJgIAACYCAAAlAgAAJAIAACQCAAAjAgAAIwIAACICAAAiAgAAIQIAACACAAAgAgAAHwIAAB8CAAAeAgAAHgIAAB0CAAAdAgAAHAIAABsCAAAbAgAAGgIAABoCAAAZAgAAGQIAABgCAAAYAgAAFwIAABYCAAAWAgAAFQIAABUCAAAUAgAAFAIAABMCAAATAgAAEgIAABICAAARAgAAEQIAABACAAAPAgAADwIAAA4CAAAOAgAADQIAAA0CAAAMAgAADAIAAAsCAAALAgAACgIAAAoCAAAJAgAACQIAAAgCAAAIAgAABwIAAAcCAAAGAgAABgIAAAUCAAAFAgAABAIAAAQCAAADAgAAAwIAAAICAAACAgBBkIUBC4ASAQAAAAIAAAADAAAABAAAAAMAAAACAAAAAQAAAAAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp+goaKjpKWmp6ipqqusra6vsLGys7S1tre4ubq7vL2+v8DBwsPExcbHyMnKy8zNzs/Q0dLT1NXW19jZ2tvc3d7f4OHi4+Tl5ufo6err7O3u7/Dx8vP09fb3+Pn6+/z9/v8AAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyAhIiMkJSYnKCkqKywtLi8wMTIzNDU2Nzg5Ojs8PT4/QEFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaW1xdXl9gYWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXp7fH1+f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f38AAAAAAAAAAPDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDx8vP09fb3+Pn6+/z9/v8AAQIDBAUGBwgJCgsMDQ4PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PAEGgmQELhA8BAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZGhscHR4fICEiIyQlJicoKSorLC0uLzAxMjM0NTY3ODk6Ozw9Pj9AQUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVpbXF1eX2BhYmNkZWZnaGlqa2xtbm9wcXJzdHV2d3h5ent8fX5/gIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp+goaKjpKWmp6ipqqusra6vsLGys7S1tre4ubq7vL2+v8DBwsPExcbHyMnKy8zNzs/Q0dLT1NXW19jZ2tvc3d7f4OHi4+Tl5ufo6err7O3u7/Dx8vP09fb3+Pn6+/z9/v////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAP/+/fz7+vn49/b19PPy8fDv7u3s6+rp6Ofm5eTj4uHg397d3Nva2djX1tXU09LR0M/OzczLysnIx8bFxMPCwcC/vr28u7q5uLe2tbSzsrGwr66trKuqqainpqWko6KhoJ+enZybmpmYl5aVlJOSkZCPjo2Mi4qJiIeGhYSDgoGAf359fHt6eXh3dnV0c3JxcG9ubWxramloZ2ZlZGNiYWBfXl1cW1pZWFdWVVRTUlFQT05NTEtKSUhHRkVEQ0JBQD8+PTw7Ojk4NzY1NDMyMTAvLi0sKyopKCcmJSQjIiEgHx4dHBsaGRgXFhUUExIREA8ODQwLCgkIBwYFBAMCAQABAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZGhscHR4fICEiIyQlJicoKSorLC0uLzAxMjM0NTY3ODk6Ozw9Pj9AQUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVpbXF1eX2BhYmNkZWZnaGlqa2xtbm9wcXJzdHV2d3h5ent8fX5/gIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp+goaKjpKWmp6ipqqusra6vsLGys7S1tre4ubq7vL2+v8DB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BV0FcwWCBa4FvQXTBeIF/AULBiEGMAZBBlAGZgZ1Bo8Gnga0BsMG7wb+BhQHIwc9B0wHYgdxB78GxQbOBtQG3wblBu4G9AYIBw4HFwcdBygHLgc3Bz0HVgdcB2UHawd2B3wHhQeLB58HpQeuB7QHvwfFB84H1AfrB/EH+gcACAsIEQgaCCAINAg6CEMISQhUCFoIYwhpCIIIiAiRCJcIogioCLEItwjLCNEI2gjgCOsI8Qj6CAAJeAh+CIcIjQiYCJ4IpwitCMEIxwjQCNYI4QjnCPAI9ggPCRUJHgkkCS8JNQk+CUQJWAleCWcJbQl4CX4JhwmNCaQJqgmzCbkJxAnKCdMJ2QntCfMJ/AkCCg0KEwocCiIKOwpBCkoKUApbCmEKagpwCoQKigqTCpkKpAqqCrMKuQrsCfIJ+wkBCgwKEgobCiEKNQo7CkQKSgpVClsKZApqCoMKiQqSCpgKowqpCrIKuArMCtIK2wrhCuwK8gr7CgELGAseCycLLQs4Cz4LRwtNC2ELZwtwC3YLgQuHC5ALlguvC7ULvgvEC88L1QveC+QL+Av+CwcMDQwYDB4MJwwtDKULqwu0C7oLxQvLC9QL2gvuC/QL/QsDDA4MFAwdDCMMPAxCDEsMUQxcDGIMawxxDIUMiwyUDJoMpQyrDLQMugzRDNcM4AzmDPEM9wwADQYNGg0gDSkNLw06DUANSQ1PDWgNbg13DX0NiA2ODZcNnQ2xDbcNwA3GDdEN1w3gDeYNAAsGCw8LFQsgCyYLLws1C0kLTwtYC14LaQtvC3gLfguXC50LpgusC7cLvQvGC8wL4AvmC+8L9QsADAYMDwwVDCwMMgw7DEEMTAxSDFsMYQx1DHsMhAyKDJUMmwykDKoMwwzJDNIM2AzjDOkM8gz4DAwNEg0bDSENLA0yDTsNQQ25DL8MyAzODNkM3wzoDO4MAg0IDRENFw0iDSgNMQ03DVANVg1fDWUNcA12DX8NhQ2ZDZ8NqA2uDbkNvw3IDc4N5Q3rDfQN+g0FDgsOFA4aDi4ONA49DkMOTg5UDl0OYw58DoIOiw6RDpwOog6rDrEOxQ7LDtQO2g7lDusO9A76Di0OMw48DkIOTQ5TDlwOYg52DnwOhQ6LDpYOnA6lDqsOxA7KDtMO2Q7kDuoO8w75Dg0PEw8cDyIPLQ8zDzwPQg9ZD18PaA9uD3kPfw+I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E4YTkROXE6ATphO/E8UTzhPUE98T5RPuE/QTCBQOFBcUHRQoFC4UNxQ9FLUTuxPEE8oT1RPbE+QT6hP+EwQUDRQTFB4UJBQtFDMUTBRSFFsUYRRsFHIUexSBFJUUmxSkFKoUtRS7FMQUyhThFOcU8BT2FAEVBxUQFRYVKhUwFTkVPxVKFVAVWRVfFXgVfhWHFY0VmBWeFacVrRXBFccV0BXWFeEV5xXwFfYVKRUvFTgVPhVJFU8VWBVeFXIVeBWBFYcVkhWYFaEVpxXAFcYVzxXVFeAV5hXvFfUVCRYPFhgWHhYpFi8WOBY+FlUWWxZkFmoWdRZ7FoQWihaeFqQWrRazFr4WxBbNFtMW7BbyFvsWARcMFxIXGxchFzUXOxdEF0oXVRdbF2QXahfiFugW8Rb3FgIXCBcRFxcXKxcxFzoXQBdLF1EXWhdgF3kXfxeIF44XmRefF6gXrhfCF8gX0RfXF+IX6BfxF/cXDhgUGB0YIxguGDQYPRhDGFcYXRhmGGwYdxh9GIYYjBilGKsYtBi6GMUYyxjUGNoY7hj0GP0YAxkOGRQZHRkjGbcUvRTGFMwU1xTdFOYU7BQAFQYVDxUVFSAVJhUvFTUVThVUFV0VYxVuFXQVfRWDFZcVnRWmFawVtxW9FcYVzBXjFekV8hX4FQMWCRYSFhgWLBYyFjsWQRZMFlIWWxZhFnoWgBaJFo8WmhagFqkWrxbDFskW0hbYFuMW6RbyFvgWcBZ2Fn8WhRaQFpYWnxalFrkWvxbIFs4W2RbfFugW7hYHFw0XFhccFycXLRc2FzwXUBdWF18XZRdwF3YXfxeFF5wXoherF7EXvBfCF8sX0RflF+sX9Bf6FwUYCxgUGBoYMxg5GEIYSBhTGFkYYhhoGHwYghiLGJEYnBiiGKsYsRjkF+oX8xf5FwQYChgTGBkYLRgzGDwYQhhNGFMYXBhiGHsYgRiKGJAYmxihGKoYsBjEGMoY0xjZGOQY6hjzGPkYEBkWGR8ZJRkwGTYZPxlFGVkZXxloGW4ZeRl/GYgZjhmnGa0Zthm8GccZzRnWGdwZ8Bn2Gf8ZBRoQGhYaHxolGp0ZoxmsGbIZvRnDGcwZ0hnmGewZ9Rn7GQYaDBoVGhsaNBo6GkMaSRpUGloaYxppGn0agxqMGpIanRqjGqwashrJGs8a2BreGuka7xr4Gv4aEhsYGyEbJxsyGzgbQRtHG2AbZhtvG3UbgBuGG48blRupG68buBu+G8kbzxvYG94b+Bj+GAcZDRkYGR4ZJxktGUEZRxlQGVYZYRlnGXAZdhmPGZUZnhmkGa8ZtRm+GcQZ2BneGecZ7Rn4Gf4ZBxoNGiQaKhozGjkaRBpKGlMaWRptGnMafBqCGo0akxqcGqIauxrBGsoa0BrbGuEa6hrwGgQbChsTGxkbJBsqGzMbORuxGrcawBrGGtEa1xrgGuYa+hoAGwkbDxsaGyAbKRsvG0gbThtXG10baBtuG3cbfRuRG5cboBumG7EbtxvAG8Yb3RvjG+wb8hv9GwMcDBwSHCYcLBw1HDscRhxMHFUcWxx0HHocgxyJHJQcmhyjHKkcvRzDHMwc0hzdHOMc7BzyHCUcKxw0HDocRRxLHFQcWhxuHHQcfRyDHI4clBydHKMcvBzCHMsc0RzcHOIc6xzxHAUdCx0UHRodJR0rHTQdOh1RHVcdYB1mHXEddx2AHYYdmh2gHakdrx26HcAdyR3PHegd7h33Hf0dCB4OHhceHR4xHjceQB5GHlEeKAB/BLsGUgc3COMHXAbxBrIIWQjAANUBEAUcBTkHAgf1BqcGsQbyBY4AjgP6ApQGOQcoBrQFGQUJB3kGLwKBAloFpQGeBCEGTAa9Bl8D7wMrASME6ARUBHwCLAQtBlsHZQN2BBUBVwTDAlIFQQSgAkMGBQYJBgsF1gANA0kGFwVgBrUI1gIYBrEGlgOYAA0EFgTfBr8HfghOBeYCzAZuBQACFgSMBfEC8AIRBc4FTQbMAbcEqAE7A1IFzwK2BbIErwTEBa8EGgLwAJIBbgTTBXsG4QXtBRMGuwczCNMB8gDAA9AEsgZUBioHIgaMBm8F9AHHAc8B4wWjBgIFHAbWA0IIQgigAoMCXAVLATUGgwatBZIH5ANsA8oBDwMNBI8D4gLIA40E7gVbAwkE+AEvA/gBcwTDBM8C4gU9BPQE9ARNAXYCpQXXBFsHWA4fAwwGSQdWAo8BhALqAj4FQAdGBdUFZQI/B/cDbgLtArUEYAIqBIAFCgV+BSICywP0AfECEQScAs4EUQYRBZEFZwULAooBKQILAt4FAAbVA0gGdgSCBoUIjwKuAXcBgwVFB8QEjQZvBLoHEQayAoAC9QCiBxYIqgT4BdYDtAe4CC8CQgPlAmMDawTUA8kEVANEBBADsgJrAwQCvwOhAn4DIASmBPgFZgTkArcDgAH9BJkE7AErBoMENgfpBUMBBwMmBPAG9gv6BC0DpARcBY8C6AHLA+QB5wbrBe8GWwT3AQMGtQXkAu4D5gPFAlMDzgQ5BRQD5QLRAgoCMQQ9AhUEQgV3AxYEegSzBLkCaQBgA6IF8QOOBzAH7wWAB4kGKwYWAjEBqQSrAmwFdAgKB2YH8ASSBDEBBgJtA1QEkgWPDJEFKAQoBdoEqwLcAocHAQHVBQAIQgcQBh8EswOKAS4DAASUAr8DFAYCBQkFfQMXBBACZwLkA6wDsQR7AkYE0wkjA04FWwFmAkkGowQ9DEEF7wM7BfkDmwLaAOQCbgNFBkIOQg5BBfYCTQVRBqAC7gIFBi4C6QQ/Bk4HVwiSAT8EUAKsAokErgFEBNkFwwXRBUcENgPkACAEIwRYBfAC1gPoBe4F2wP2Bu4BAgIyA64DxQN8A0oGTAUYBFMFAAKIAk8CEgT5At8DrASuBR0FtwWrAu0CEwSkAkkDdAVtBHIEjgKrA24CTQRmBOIDaQE1BLMEJgVtA8MEdwIsBFkDcgaLAt0BcgaLBTwDkgQrAtcCLAQ3BTcMOwU0AzMFNQStAfgBbwNwAnYFeQN5A3AFKAN7A34FqwJCBgkF0QNCAtcDAAWsBpYBYgSPAWEDmQUuBDAE/ALIA8UFxwSmAk0B+AKnA2YG8gMRAm4GggXABasIAALuAe4CiAS/BGICTgdMB1wGkQQ8AoYC7AGOB7gEWwIsBksEdgXLBxIDFQOuA0UC+gO3Az8GtwTbAgADsgL3A6ACNgRGAvgBnQaeBVQEUQsAA/MEOwLVB9sE9ABBC2QF+gatBcQBgwMNBYcDHwUcDNEBHwUnBS0DigGfA64DTwROBVAEsgNRAlMFVQQvAu0D7wP4A5IClQT9A4wEbwIEBDQCHAN4Au0D9gNfAwwJ9ASqA/wCCgFeAkoEzATZBdsEtAMGBMYGtQVuAUkChQMkBH8F3wRsA24EVAYeBMQBNQIeAsEGxwXHBfgDdgN6C34EKwJABP0FtgNKBX8DQgP7A/0D8AHAAi8DqQTLA80DgALBBKYIQANCAqAC3QRDAmcDawMGA2gD+QQDBLUDKAFuBAII+AZkBmENugEOBhwI0gJWAdYD6wQ2BzgHOAduAjgCNwccBCsCKAQYBTwD6gI/BTMEMQU2BO4BIAGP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GFJJRkYAAAAAV0VCUFZQOFgAQeKDAgsfrZSMsJuMh7SdjYaC/v7z5sSxmYyFgoEyGBAJBwUDAgBBkYQCC48EBwAHAAcABgAGgAVWBQAFAAXABJoEgARWBDQEJQQABAAE4APIA7cDqwOPA4ADbgNnA1YDRgM0AysDGgMSAwADAAPwAuQC3ALQAsUCwAKyAqsCoAKaAo8ChwKAAncCbgJnAl8CVgJQAkoCQAI8AjQCLwIrAiMCHQIWAhACCgIAAgAC+AH0Ae4B6AHjAd0B2QHTAc0BygHEAcABuwG2AbIBqwGoAaMBnwGaAZYBkwGPAYoBhgGAAYABeQF2AXIBbgFqAWcBYwFfAVsBVgFWAVABTQFKAUYBQwFAATwBOAE0ATEBLgErASgBJQEgAR8BGwEYARUBEgEQAQwBCgEGAQABAAEAAfsA+AD1APIA8ADtAOoA6ADkAOIA3wDdANoA2ADWANMA0ADNAMsAyQDGAMQAwAC/ALwAuwC3ALUAswCwAK8AqwCrAKgApQCjAKAAnwCcAJoAmACWAJQAkgCQAI4AiwCKAIcAhQCDAIAAgAB9AHsAeQB3AHUAcwBxAG8AbgBrAGkAZwBmAGQAYgBgAF4AXABbAFkAVgBWAFMAUgBQAE0ATABKAEkARwBFAEMAQgBAAD8APQA7ADkANwA2ADQAMwAxAC8ALgAsACsAKQAoACYAJAAjACEAIAAeAB0AGwAZABgAFgAVABMAEgAQAA8ADQAMAAoACQAHAAYABAADAAABAgMGBAUGBgYGBgYGBgcAQbCIAgvyGv///////////////////////////////////////////7D2////////////3/H8///////////5/f3////////////0/P//////////6v7+///////////9///////////////2/v//////////7/3+///////////+//7////////////4/v//////////+//+///////////////////////////9/v//////////+/7+///////////+//7////////////+/f/+////////+v/+//7////////+/////////////////////////////////////////////////////////9n/////////////4fzx/f///v/////q+vH6/f/9/v/////+////////////3/7+///////////u/f7+///////////4/v//////////+f7////////////////////////////9////////////9/7////////////////////////////9/v///////////P/////////////////////////////+/v///////////f/////////////////////////////+/f//////////+v/////////////+/////////////////////////////////////////////////////////7r7+v//////////6vv0/v/////////7+/P9/v/+///////9/v//////////7P3+///////////7/f3+/v/////////+/v///////////v7+///////////////////////////+/////////////v7////////////+/////////////////////////////v////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////j/////////////+v78/v/////////4/vn9///////////9/f//////////9v39///////////8/vv+/v/////////+/P//////////+P79///////////9//7+///////////7/v//////////9fv+///////////9/f7////////////7/f///////////P3+/////////////v/////////////8////////////+f/+//////////////7//////////////f//////////+v///////////////////////////////////////////v///////////////////////////4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgP2I/v/k24CAgICAvYHy/+PV/9uAgIBqfuP81tH//4CAgAFi+P/s4v//gICAtYXu/t3q/5qAgIBOhsr3xrT/24CAgAG5+f/z/4CAgICAuJb3/+zggICAgIBNbtj/7OaAgICAgAFl+//x/4CAgICAqovx/OzR//+AgIAldMTz5P///4CAgAHM/v/1/4CAgICAz6D6/+6AgICAgIBmZ+f/06uAgICAgAGY/P/w/4CAgICAsYfz/+rhgICAgIBQgdP/wuCAgICAgAEB/4CAgICAgICA9gH/gICAgICAgID/gICAgICAgICAgMYj7d/Bu6KgkZs+gy3G3ayw3J383QFEL5LQlafdov/fgAGV8f/d4P//gICAuI3q/d7c/8eAgIBRY7XysL75yv//gAGB6P3WxfLE//+AY3nS+snG/8qAgIAXW6Pyqrv30v//gAHI9v/q/4CAgICAbbLx/+f1//+AgIAsgsn9zcD//4CAgAGE7/vb0f+lgICAXojh+9q+//+AgIAWZK71uqH/x4CAgAG2+f/o64CAgICAfI/x/+PqgICAgIAjTbX7wdP/zYCAgAGd9//s5///gICAeY3r/+Hj//+AgIAtY7z7w9n/4ICAgAEB+//V/4CAgICAywH4//+AgICAgICJAbH/4P+AgICAgP0J+PvP0P/AgICArw3g88G5+cb//4BJEavdobPsp//qgAFf9/3Ut///gICA71r0+tPR//+AgICbTcP4vMP//4CAgAEY7/va2//NgICAyTPb/8S6gICAgIBFLr7vydr/5ICAgAG/+///gICAgICA36X5/9X/gICAgICNfPj//4CAgICAgAEQ+P//gICAgICAviTm/+z/gICAgICVAf+AgICAgICAgAHi/4CAgICAgICA98D/gICAgICAgIDwgP+AgICAgICAgAGG/P//gICAgICA1T76//+AgICAgIA3Xf+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgMoY1eu6v9yg8K//fia26Km45K7/u4A9Lorbl7Lwqv/YgAFw5vrHv/ef//+Apm3k/NPX/66AgIAnTaLorLT1sv//gAE03PbGx/nc//+AfEq/87fB+t3//4AYR4Lbmqrztv//gAG24fnb8P/ggICAlZbi/NjN/6uAgIAcbKryt8L+3///gAFR5vzMy//AgICAe2bR97zE/+mAgIAUX5nzpK3/y4CAgAHe+P/Y1YCAgICAqK/2/OvN//+AgIAvdNf/09T//4CAgAF57P3U1v//gICAjVTV/MnK/9uAgIAqUKDworn/zYCAgAEB/4CAgICAgICA9AH/gICAgICAgIDuAf+AgICAgICAgDBS4Q2GGLMDy6xfd2piiBxVXDhoKLizFPj+hUpLuN1Jl/P8ZIkCVVwAAClK2sF+Dau3QFl9V5JUcsoZTmmM0zhl7gEMX3WhMlL2N1QyLLtasVeqD+cz9XPa7l9o4sxjdYMOmW7tpzBHxtnATzwVa0n6AxRPDPsaVDILmXMcy9cmBjfMb9h3uywqL3Z13cwlZGFUsyQVh30KqBQEIme/HhSDFbRW4wLlc2+xykRCTSYo+666c+3rUAr7tmodC9Q6DWg72zWDHggrlWvOd/DlgVG8O4V4lJSfADzt5ScAAAAABwYGBQUFBQQEBAQEBAQEAwMDAwMDAwMDAwMDAwMDAwICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQB/f79/n7/ff4+fr7/P3+9/h4+Xn6evt7/Hz9ff5+/3f4OHi4+Tl5ufo6err7O3u7/Dx8vP09fb3+Pn6+/z9/t/gYOFh4mLjY+Rk5WXmZudn6Gjpaepq62vsbO1t7m7vb/Bw8XHycvNz9HT1dfZ293f4ePl5+nr7e/x8/X3+fv9fwAIBAwCCgYOAQkFDQMLBw9OU3QzX18yMTJiYXNpY19zdHJpbmdJY05TXzExY2hhcl90cmFpdHNJY0VFTlNfOWFsbG9jYXRvckljRUVFRQAAkJQAAGCOAABOU3QzX18yMTJiYXNpY19zdHJpbmdJaE5TXzExY2hhcl90cmFpdHNJaEVFTlNfOWFsbG9jYXRvckloRUVFRQAAkJQAAKiOAABOU3QzX18yMTJiYXNpY19zdHJpbmdJd05TXzExY2hhcl90cmFpdHNJd0VFTlNfOWFsbG9jYXRvckl3RUVFRQAAkJQAAPCOAABOU3QzX18yMTJiYXNpY19zdHJpbmdJRHNOU18xMWNoYXJfdHJhaXRzSURzRUVOU185YWxsb2NhdG9ySURzRUVFRQAAAJCUAAA4jwAATlN0M19fMjEyYmFzaWNfc3RyaW5nSURpTlNfMTFjaGFyX3RyYWl0c0lEaUVFTlNfOWFsbG9jYXRvcklEaUVFRUUAAACQlAAAhI8AAE4xMGVtc2NyaXB0ZW4zdmFsRQAAkJQAANCPAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0ljRUUAAJCUAADsjwAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJYUVFAACQlAAAFJAAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWhFRQAAkJQAADyQAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0lzRUUAAJCUAABkkAAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJdEVFAACQlAAAjJAAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWlFRQAAkJQAALSQAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0lqRUUAAJCUAADckAAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJbEVFAACQlAAABJEAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SW1FRQAAkJQAACyRAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0lmRUUAAJCUAABUkQAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJZEVFAACQlAAAfJEAQbGjAgvYBgEXAh0YEwMeGxkLFAgEDR8WHBIaCgcMFREJBhAFDw5OMTBfX2N4eGFiaXYxMTZfX3NoaW1fdHlwZV9pbmZvRQAAAADQlAAA0JEAAMCUAABOMTBfX2N4eGFiaXYxMTdfX2NsYXNzX3R5cGVfaW5mb0UAAADQlAAAAJIAAPSRAABOMTBfX2N4eGFiaXYxMTdfX3BiYXNlX3R5cGVfaW5mb0UAAADQlAAAMJIAAPSRAABOMTBfX2N4eGFiaXYxMTlfX3BvaW50ZXJfdHlwZV9pbmZvRQDQlAAAYJIAAFSSAAAAAAAA1JIAADkAAAA6AAAAOwAAADwAAAA9AAAATjEwX19jeHhhYml2MTIzX19mdW5kYW1lbnRhbF90eXBlX2luZm9FANCUAACskgAA9JEAAHYAAACYkgAA4JIAAGIAAACYkgAA7JIAAGMAAACYkgAA+JIAAGgAAACYkgAABJMAAGEAAACYkgAAEJMAAHMAAACYkgAAHJMAAHQAAACYkgAAKJMAAGkAAACYkgAANJMAAGoAAACYkgAAQJMAAGwAAACYkgAATJMAAG0AAACYkgAAWJMAAHgAAACYkgAAZJMAAHkAAACYkgAAcJMAAGYAAACYkgAAfJMAAGQAAACYkgAAiJMAAAAAAADUkwAAOQAAAD4AAAA7AAAAPAAAAD8AAABOMTBfX2N4eGFiaXYxMTZfX2VudW1fdHlwZV9pbmZvRQAAAADQlAAAsJMAAPSRAABOMTBfX2N4eGFiaXYxMjBfX3NpX2NsYXNzX3R5cGVfaW5mb0UAAAAA0JQAAOCTAAAkkgAAU3Q5ZXhjZXB0aW9uAAAAAAAAAABIlAAAMQAAAEAAAABBAAAAU3QxMWxvZ2ljX2Vycm9yANCUAAA4lAAA8JQAAAAAAAB8lAAAMQAAAEIAAABBAAAAU3QxMmxlbmd0aF9lcnJvcgAAAADQlAAAaJQAAEiUAAAAAAAAJJIAADkAAABDAAAAOwAAADwAAABEAAAARQAAAEYAAABHAAAAU3Q5dHlwZV9pbmZvAAAAAJCUAACwlAAAAAAAAAiUAAA5AAAASAAAADsAAAA8AAAARAAAAEkAAABKAAAASwAAAJCUAAAUlAAAAAAAAPCUAABMAAAATQAAAE4AQYyqAgsysLABABCVAAAUlQAAGJUAAByVAAAglQAAJJUAACiVAAAslQAAMJUAADSVAAA4lQAAPJU='),c=>c.charCodeAt(0)),printErr:()=>{}})
 }
 const engine=await webpModule831
 const opts={
    quality: 75,
    target_size: 0,
    target_PSNR: 0,
    method: 4,
    sns_strength: 50,
    filter_strength: 60,
    filter_sharpness: 0,
    filter_type: 1,
    partitions: 0,
    segments: 4,
    pass: 1,
    show_compressed: 0,
    preprocessing: 0,
    autofilter: 0,
    partition_limit: 0,
    alpha_compression: 1,
    alpha_filtering: 1,
    alpha_quality: 100,
    lossless: 0,
    exact: 0,
    image_hint: 0,
    emulate_jpeg_size: 0,
    thread_level: 0,
    low_memory: 0,
    near_lossless: 100,
    use_delta_palette: 0,
    use_sharp_yuv: 0,
}
 const data=engine.encode(g.getImageData(0,0,w,h).data,w,h,{...opts,quality:q,lossless:+lossless,exact:1,method:3,low_memory:1})
 return data?.length?new Blob([data],{type:'image/webp'}):null
}
const norm831=s=>String(s||'').normalize('NFC').toLowerCase()
const clean831=s=>norm831(s).replace(/^!?\[\[|\]\]$/g,'').split('|')[0].split('#')[0].trim()
const name831=p=>p.split('/').pop().replace(/\.[^.]+$/,'')
const web831=p=>p.replace(/\.[^.]+$/,'.webp')
const quarantine831='Anexos/Quarentena/'
const text831=f=>/\.(md|base|canvas|txt|html|css|csv|json)$/i.test(f.path)
function decoded831(s){try{return decodeURIComponent(s.replace(/%(?![\da-f]{2})/ig,'%25'))}catch{return s}}
// Um nome contido em outro nome não é uma referência ao arquivo curto.
function mentionsImage985(text,name){
 for(let at=text.indexOf(name);at>=0;at=text.indexOf(name,at+1)){
  const before=text[at-1]||'',after=text[at+name.length]||''
  if(!/[\p{L}\p{N}\p{M}._-]/u.test(before)&&!/[\p{L}\p{N}\p{M}_-]/u.test(after))return true
 }
 return false
}
const portraitReport988='Sistema/Auditoria/Autoria e imagens.md'
// Somente no relatório gerado pelo painel. A referência histórica pode ser
// texto ou link. Incorporações e campos da nota continuam protegidos.
function historicalPortrait988(text,path,embeds){
 if(typeof text!=='string'||!path.startsWith('Anexos/Retratos/'))return false
 const raw=norm831(decoded831(text)).replaceAll('\\/','/'),name=norm831(path.split('/').pop()),stem=name831(name)
 if(!stem||!mentionsImage985(raw,name))return false
 if(embeds?.some(item=>[name,stem].includes(clean831(decoded831(item.link||'')).split('/').pop())))return false
 const front=raw.match(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\n---[ \t]*(?:\r?\n|$)/)?.[0]
 if(front?.includes(stem)||/^\uFEFF?---[ \t]*\r?\n/.test(raw)&&!front)return false
 for(const hit of raw.matchAll(/!\s*\[\[[^\]]*\]\]|!\s*\[[^\]]*\]\s*\(\s*[^\n]*|<[^>]+>|\burl\s*\(\s*[^\n]*|^\s*\[[^\]]+\]:[^\n]*|^\s*(?:portrait|cover|image|banner)\s*:[^\n]*/gmi)){
  if(hit[0].includes(stem))return false
 }
 return true
}
async function readPortraitReport988(v,cache){
 const file=v.getAbstractFileByPath(portraitReport988)
 if(!file)return null
 const stamp=stampFile821(file),text=await v.read(file)
 if(v.getAbstractFileByPath(portraitReport988)!==file||stampFile821(file)!==stamp)throw Error('O relatório mudou. Atualize o Diagnóstico.')
 return {file,stamp,text,embeds:cache?.getFileCache?.(file)?.embeds}
}
async function index831(d,job={},target984=null){
 // A lixeira do Diagnóstico confere uma imagem por vez, inclusive SVG, sem
 // incluir novos formatos entre os alvos de conversão do armazenamento.
 const v=d.app.vault,all=v.getFiles(),docs=all.filter(text831),files=target984?[target984]:list830(v),cache=d.app.metadataCache
 const names=files.map(f=>[norm831(f.path.split('/').pop()),f.path])
 const refs=new Set(),notes=new Map(),unsafe=new Set(),logos=new Set(),empty=[],paths=new Map(),stems=new Map()
 const put=(map,k,p)=>{if(!map.has(k))map.set(k,[]);map.get(k).push(p)}
 for(const f of files){
  const p=f.path
  put(paths,norm831(p),p);put(stems,norm831(name831(p)),p)
 }
 const sources985=new Set()
 let historical988=false
 const seen=(p,source)=>{
  refs.add(p)
  if(target984&&source)sources985.add(source)
  if(!notes.get(p)?.some(n=>n.path===source))unsafe.add(p)
 }
 const affected=(link,source,wiki=false)=>{
  const s=clean831(decoded831(link)),key=s.replace(/\.(png|webp|jpe?g|svg|gif|avif)$/i,'').split('/').pop()
  if(target984&&/\.(png|webp|jpe?g|svg|gif|avif)$/i.test(s)&&s.split('/').pop()!==names[0][0])return
  if(target984&&wiki&&stems.has(key)&&!paths.has(s)){
   const note=cache?.getFirstLinkpathDest?.(decoded831(link).split('#')[0].trim(),source)
   if(note?.extension==='md'&&v.getAbstractFileByPath(note.path)===note)return
  }
  for(const path of paths.get(s)||stems.get(key)||[]){seen(path,source);unsafe.add(path)}
 }
 const stamps=new Map(docs.map(f=>[f.path,stampFile821(f)]))
 for(let i=0;i<docs.length;i+=10){
  if(job.pause||document.hidden)throw Error('Leitura pausada. Retome a análise.')
  await Promise.all(docs.slice(i,i+10).map(async f=>{
   const path=f.path,s=await v.read(f)
   if(target984&&path===portraitReport988&&job.report988){
    if(job.report988.file!==f||job.report988.text!==s||job.report988.stamp!==stampFile821(f))throw Error('O relatório mudou. Atualize o Diagnóstico.')
    if(historicalPortrait988(s,target984.path,cache?.getFileCache?.(f)?.embeds)){historical988=true;return}
    throw Error('O relatório usa esta imagem. Confira a referência antes de mover.')
   }
   let rest=s
   if(file800(path)&&header230(s)){
    const m=splitDoc(s).m
    if(m&&['work','obra','collection','ph-author'].includes(m.type)){
     const portrait=m.type==='ph-author',field=portrait?'portrait':'cover',value=m[field],p=clean831(value)
     const logo=portrait&&!!(m.organization||m.logo200||m.photoLabel==='Logotipo')
     if(!value&&!m.presetPhoto&&!m.portraitUnknown200&&!m.coverMember273&&!m.phExample161&&!m.demo&&m.title)
      empty.push({path,title:m.title,portrait,field,logo,profile:portrait?'':m.partner240?'Dela':'Meu',extra:[m.format,m.publisher,m.volume,m.isbn].filter(Boolean).join(' · ')})
     if(value&&typeof value==='string'){
      const file=paths.get(p)?.[0]
      if(file){
       refs.add(file)
       if(target984)sources985.add(path)
       if(logo)logos.add(file)
       if(paths.get(p).length===1&&value.includes(file)&&header230(s)[0].includes(value)&&s.split(file).length===2){
        put(notes,file,{path,field,value})
        rest=s.replace(value,'')
       }else unsafe.add(file)
      }else affected(value,path)
     }
    }
   }
   for(const link of rest.matchAll(/!?\[\[([^\]\n|]+)|\]\(([^)\n]+)\)/g))affected(link[1]||link[2],path,link[0].startsWith('[['))
   const text=norm831(decoded831(rest)).replaceAll('\\/','/')
   if(/\.(png|webp|jpe?g|svg|gif|avif)\b/.test(text))for(const [name,p] of names){
    if(target984?mentionsImage985(text,name):text.includes(name)){seen(p,path);unsafe.add(p)}
   }
  }))
 }
 for(const map of [cache?.resolvedLinks,cache?.unresolvedLinks])for(const [src,targets] of Object.entries(map||{})){
  if(historical988&&src===portraitReport988)continue
  for(const [p,count] of Object.entries(targets)){
   if(paths.has(norm831(p)))for(const path of paths.get(norm831(p))){seen(path,src);if(count>1)unsafe.add(path)}
   else if(target984||/\.(jpg|jpeg|png|webp)$/i.test(p))affected(p,src)
  }
 }
 for(const f of files)if(!notes.has(f.path)||stems.get(norm831(name831(f.path))).length!==1||web831(f.path)!==f.path&&v.getAbstractFileByPath(web831(f.path)))unsafe.add(f.path)
 for(const group of notes.values())group.sort((a,b)=>a.path.localeCompare(b.path))
 for(const f of docs)if(stamps.get(f.path)!==stampFile821(f))throw Error('As notas mudaram. Analise novamente.')
 return {refs,notes,unsafe,logos,empty,stamps,sources985}
}
function checkIndex831(v,idx){
 const docs=v.getFiles().filter(text831)
 if(docs.length!==idx.stamps.size||docs.some(f=>idx.stamps.get(f.path)!==stampFile821(f)))throw Error('Uma nota mudou. Analise novamente.')
}
function replace831(s,n,from,to){
 const old=n.value.replace(n.original||from,()=>from),next=old.replace(from,()=>to)
 const m=splitDoc(s).m,head=header230(s)[0]
 if(m[n.field]!==old||!head.includes(old)||head.split(old).length!==2)throw Error('O vínculo mudou. Confira a ficha.')
 const changed=head.replace(old,()=>next)+s.slice(head.length)
 if(!eq800({...m,[n.field]:next},splitDoc(changed).m))throw Error('A ficha exige revisão manual.')
 return changed
}
async function migrate831(d,r,idx,f,file,out){
 const v=d.app.vault,ad=v.adapter,p=r.path,to=web831(p),notes=idx.notes.get(p)
 if(!notes?.length||idx.unsafe.has(p)||await ad.exists(to)||v.getAbstractFileByPath(to)||!eq800(notes,r.notes))
  throw Error('Vínculo ou destino alterado. Analise novamente.')
 checkIndex831(v,idx)
 const meta={path:p,to,notes}
 await verified140(ad,file+'.json',state800(meta))
 const dest=await v.createBinary(to,out.bytes)
 if(await sum830(await v.readBinary(dest))!==r.after)throw Error('WebP incompleto. Use Desfazer Otimização.')
 for(const n of notes){
  const card=v.getAbstractFileByPath(n.path)
  await v.process(card,s=>{
   if(card.path!==n.path)throw Error('A ficha foi movida.')
   return replace831(s,n,p,to)
  })
  if(splitDoc(await v.read(card)).m[n.field]!==n.value.replace(p,()=>to))throw Error('Confira o vínculo da imagem.')
  idx.stamps.set(n.path,stampFile821(card))
 }
 checkIndex831(v,idx)
 if(f.path!==p||await sum830(await v.readBinary(f))!==r.before||await sum830(await v.readBinary(dest))!==r.after)throw Error('A imagem mudou durante a conversão.')
 await v.delete(f)
}
async function reverse831(d,item,restore,idx,blocked){
 const {file,key,before,after}=item,v=d.app.vault,ad=v.adapter
 const {path:p,to,notes}=parseState800(await ad.read(file+'.json'))
 if(!mediaPath830(p)||p.includes('\\')||pathKey830(p)!==key||to!==web831(p)||to===p||blocked.has(p)||blocked.has(to)||!notes?.length)return false
 const old=v.getAbstractFileByPath(p),dest=v.getAbstractFileByPath(to)
 if(old&&await sum830(await v.readBinary(old))!==before||dest&&await sum830(await v.readBinary(dest))!==after)return false
 const original=await ad.readBinary(file)
 if(await sum830(original)!==before)return false
 const todo=[]
 for(const n of notes){
  if(!file800(n.path)||!['cover','portrait'].includes(n.field)||clean831(n.value)!==norm831(p))return false
  const card=v.getAbstractFileByPath(n.path)
  if(!card||blocked.has(card.path))return false
  const current=splitDoc(await v.read(card)).m[n.field]
  if(current===n.value.replace(p,()=>to))todo.push([card,n])
  else if(current!==n.value)return false
 }
 if(!restore&&(!dest||old||todo.length!==notes.length))return false
 if(restore){
  checkIndex831(v,idx)
  if(!old)await v.createBinary(p,original)
  if(await sum830(await v.readBinary(v.getAbstractFileByPath(p)))!==before)return false
  for(const [card,n] of todo){
   await v.process(card,s=>replace831(s,{...n,original:p},to,p))
   idx.stamps.set(card.path,stampFile821(card))
  }
  if(dest){
   const external=idx.unsafe.has(to)&&idx.refs.has(to)||(idx.notes.get(to)||[]).some(n=>!notes.some(q=>q.path===n.path))
   if(external)return false
   checkIndex831(v,idx)
   if(dest.path!==to||await sum830(await v.readBinary(dest))!==after)return false
   await v.delete(dest)
  }
 }
 await ad.remove(file);await ad.remove(file+'.json')
 return true
}
function picture831(v,host,p){
 const f=v.getAbstractFileByPath(p)
 if(!f||!v.getResourcePath)return
 const img=panelImage(host,{cls:'thumb831'})
 img.loading='lazy';img.alt=name831(p);img.src=v.getResourcePath(f)
}
function review831(d,paths,archived,finish){
 const v=d.app.vault,box=new Modal(d.app),root=box.contentEl,selected=new Set()
 utility618(box);skin831(box,'images')
 box.titleEl.setText(archived?'Quarentena':'Imagens sem vínculo')
 root.createEl('small',{text:archived?'Restaure os arquivos antes de usá-los. A lixeira mantém a política do vault.':'Confira as miniaturas. Vincule a uma ficha vazia ou mova para a quarentena. Usos externos podem não aparecer.'})
 const bar=root.createDiv({cls:'actions831'}),note=root.createDiv({cls:'notice831'}),list=root.createDiv({cls:'scroll831'})
 let busy=false
 const rows=[],update=()=>{
  for(const [p,c] of rows)c.checked=selected.has(p)
  apply.disabled=busy||!selected.size
  if(trash)trash.disabled=apply.disabled
  note.setText(selected.size+' de '+rows.length+' selecionadas')
 }
 const choose=button(bar,'Selecionar Tudo',()=>{if(busy)return;const all=selected.size===rows.length;selected.clear();if(!all)for(const [p] of rows)selected.add(p);update()})
 const apply=button(bar,archived?'Restaurar':'Mover para Quarentena',()=>act(false),true)
 const trash=archived?button(bar,'Mover para Lixeira',()=>act(true)):null
 const stamp=new Map()
 async function act(remove){
  if(busy||!selected.size)return
  const items=[...selected]
  if(!await ask(d.app,remove?'Enviar à lixeira?':archived?'Restaurar imagens?':'Separar imagens?',items.length+' arquivos selecionados. '+(remove?'A restauração dependerá da lixeira do vault.':archived?'Os arquivos voltam aos caminhos anteriores.':'A quarentena permite restaurar e ainda ocupa espaço.')))return
  busy=true;bar.inert=list.inert=true
  try{
   await lock830(d,async()=>{
    const idx=await index831(d),blocked=await protected830(d),saved=new Set((await saved830(d)).map(x=>x.key))
    for(const p of items){
     const old=archived?p.replace(quarantine831,'Anexos/'):p,to=archived?old:p.replace('Anexos/',quarantine831)
     const f=v.getAbstractFileByPath(p)
     if(!mediaPath830(old)||!f||stamp.get(p)!==stampFile821(f)||blocked.has(old)||saved.has(pathKey830(old))||idx.refs.has(old)||await v.adapter.exists(to))throw Error('Arquivo protegido ou alterado. Analise novamente.')
     checkIndex831(v,idx)
     if(remove){await v.trash(f,false);continue}
     const dir=to.slice(0,to.lastIndexOf('/'))
     for(const part of archived?[dir]:[quarantine831.slice(0,-1),dir])if(!await v.adapter.exists(part))await v.createFolder(part)
     if(f.path!==p||await v.adapter.exists(to))throw Error('O destino mudou.')
     await v.rename(f,to)
    }
   })
   new Notice(items.length+' imagens processadas.')
  }catch(e){new Notice(e.message)}
  finally{box.close();finish()}
 }
 for(const p of paths){
  const f=v.getAbstractFileByPath(p)
  if(!f)continue
  stamp.set(p,stampFile821(f))
  const row=list.createDiv({cls:'imageRow831'}),c=check343(row)
  rows.push([p,c]);c.onchange=()=>{if(c.checked)selected.add(p);else selected.delete(p);update()}
  picture831(v,row,p)
  const desc=row.createDiv();desc.createEl('strong',{text:name831(p)});desc.createEl('small',{text:(p.includes('/Retratos/')?'Retrato':'Capa')+' · '+mb830(f.stat.size)})
  if(!archived)button(row,'Vincular',async()=>{
   try{
    const match=new Modal(d.app),content=match.contentEl
    utility618(match);skin831(match,'link');match.titleEl.setText('Vincular imagem')
    const pic=content.createDiv({cls:'imageRow831'});picture831(v,pic,p);pic.createDiv({text:f.name})
    const input=content.createEl('input',{type:'search',placeholder:'Buscar ficha sem imagem'})
    input.style.width='100%'
    const options=content.createDiv({cls:'scroll831'})
    const norm=x=>folded(x).replace(/[^a-z0-9]/g,'')
    const seed=norm(name831(p).replace(/-\d{12,}$/,''))
    const cards=(d.empty831||d.job830?.idx?.empty||[]).filter(x=>x.portrait===p.includes('/Retratos/')).sort((a,b)=>Number(norm(b.title)===seed)-Number(norm(a.title)===seed)||a.title.localeCompare(b.title))
    const draw=()=>{
     options.empty()
     const group=cards.filter(o=>norm(o.title+' '+o.extra).includes(norm(input.value)))
     if(!group.length)options.createEl('small',{text:'Nenhuma ficha vazia compatível. Confira se a imagem já foi substituída.'})
     for(const o of group.slice(0,50)){
      const label=[o.title,o.profile,o.extra].filter(Boolean).join(' · ')
      button(options,label,async()=>{
       if(!await ask(d.app,'Vincular à ficha?',label+' · '+f.name+' · O vínculo será o novo lote de Desfazer do Registro Rápido.'))return
       try{
        const idx=await index831(d),target=v.getAbstractFileByPath(o.path)
        if(d.sync800?.busy||!idx.empty.some(t=>eq800(t,o))||idx.refs.has(p)||!target||f.path!==p||stampFile821(f)!==stamp.get(p))throw Error('O vínculo mudou. Analise novamente.')
        const before=await v.read(target),m=splitDoc(before).m
        const value=o.portrait?p:'[['+p+']]'
        const head=header230(before)[0],line=new RegExp('^'+o.field+':[^\\r\\n]*','m')
        const entry=o.field+': '+JSON.stringify(value)
        const next=(line.test(head)?head.replace(line,()=>entry):head.replace(/^(\uFEFF?---\r?\n)/,a=>a+entry+(head.includes('\r\n')?'\r\n':'\n')))+before.slice(head.length)
        if(!eq800({...m,[o.field]:value},splitDoc(next).m))throw Error('Confira as propriedades da ficha.')
        await commit260(d,[{path:o.path,before,after:next}])
        match.close();selected.delete(p);rows.splice(rows.findIndex(x=>x[0]===p),1);row.remove();update()
        if(d.empty831)d.empty831=d.empty831.filter(x=>x.path!==o.path)
        if(d.job830?.idx){d.job830.orphans=d.job830.orphans.filter(x=>x!==p);d.job830.idx.empty=d.job830.idx.empty.filter(x=>x.path!==o.path)}
        if(!rows.length)box.close()
        finish(true);new Notice('Imagem vinculada. Para reverter, use Desfazer no Registro Rápido.')
       }catch(e){new Notice(e.message)}
      })
     }
    }
    input.oninput=draw;draw();match.open()
   }catch(e){new Notice(e.message)}
  })
 }
 update();box.open()
}
function skin831(b,icon){
 const host=b.modalEl,r=b.contentEl
 if(!host?.classList||host.classList.contains('ph831'))return
 host.addClass('ph831')
 const glyph=document.createElement('span')
 glyph.className='glyph831';glyph.setAttribute('aria-hidden','true')
 if(setIcon)setIcon(glyph,icon)
 b.titleEl.prepend(glyph)
 r.createEl('style',{text:`
 .modal.ph831{--lav831:#b69aed;--mint831:#76bfad;--rule831:var(--background-modifier-border,#333);font-variant-numeric:tabular-nums;max-width:min(94vw,680px)}
 .modal.ph831 .modal-title{display:flex;gap:10px;align-items:center;padding-right:34px;margin-bottom:14px;letter-spacing:.01em;font-size:15px;font-weight:600;line-height:1.35}
 .ph831 .glyph831{display:inline-flex;color:var(--lav831);align-items:center;flex:none}
 .ph831 .glyph831 svg{height:19px;width:19px}
 .modal.ph831 .modal-content [hidden],.ph831 .notice831:empty,.ph831 .p140-msg:empty{display:none!important}
 .ph831 :is(.storage830,.system831,.scroll831,.section830,.sync800){min-width:0;overflow-wrap:anywhere}
 .ph831 .system831{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;line-height:1.45;font-size:13px}
 .ph831 .system831 .ph-options,.ph831 .actions831{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(134px,100%),1fr))!important;gap:6px!important;margin:0!important}
 .modal.ph831 :is(.system831,.storage830,.actions831,.scroll831,.review800,.syncModal801,.ph-foot) button.pd-control:not([hidden]){font-size:12px!important;font-weight:500!important;min-height:35px!important;height:auto!important;padding:6px 9px!important;border-radius:8px!important;box-shadow:none!important;white-space:normal!important;line-height:1.35!important;min-width:0!important;overflow-wrap:anywhere}
 .modal.ph831 .modal-content button.pd-control.primary831{color:var(--mint831)!important;border-color:#76bfad70!important;background:#76bfad0d!important}
 .modal.ph831 .modal-content button.pd-control:active{background:#b69aed18!important}
 .ph831 .metrics831{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,92px),1fr));gap:7px}
 .ph831 .metrics831>div{display:grid;gap:3px;align-content:center;border:1px solid var(--rule831);border-radius:10px;padding:9px 11px;background:var(--background-secondary-alt,#8881)}
 .ph831 .metrics831 strong{font-size:16px;font-weight:550;line-height:1.2;letter-spacing:-.02em}
 .ph831 .metrics831>div:first-child strong,.ph831 .notice831{color:var(--mint831)}
 .ph831 :is(.metrics831 small,.eyebrow831){font-size:10px;letter-spacing:.09em;text-transform:uppercase;color:var(--text-muted);font-weight:600}
 .ph831 .eyebrow831{display:block;margin-top:4px}
 .ph831 .notice831,.ph831 .system831 .p140-msg{white-space:pre-line!important;font-size:12px!important;line-height:1.55!important;margin:0!important}
 .ph831 .system831 .p140-msg{color:var(--text-normal)!important;border-left:2px solid var(--lav831);padding:3px 0 3px 11px!important}
 .ph831 .system831 .schedule831{display:flex!important;justify-content:space-between!important;align-items:center!important;flex-wrap:wrap;gap:6px;border-block:1px solid var(--rule831);padding:9px 0}
 .ph831 .schedule831>label,.ph831 .schedule831>div{width:100%;justify-content:space-between}
 .ph831 .schedule831 select{min-height:34px;max-width:54%;border-radius:8px}
 .ph831 .scroll831{display:grid;gap:5px;max-height:52vh;overflow:auto;margin-top:10px}
 .ph831 .imageRow831,.ph831 .pair831{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--rule831);font-size:12px}
 .ph831 .imageRow831>div{flex:1;min-width:0}.ph831 .imageRow831 small{display:block}
 .ph831 .thumb831{width:42px;height:52px;object-fit:contain;border-radius:6px;flex:none}
 .ph831 .review800,.ph831 .later661{padding:12px 0;border-block:1px solid var(--rule831)}
 .ph831 .review800 strong{font-weight:550;color:var(--lav831)}
 .ph831 .sync800.review800{container-type:inline-size;margin:0;padding:9px 0;border-top:0}
 .ph831 .review800 .row833{display:grid;grid-template-columns:minmax(0,1fr) 132px;align-items:center;gap:12px}
 .ph831 .review800 .row833>div{min-width:0;overflow-wrap:anywhere}
 .ph831 .review800 .row833 small{display:block;color:var(--text-muted);font-size:12px}
 .ph831 .review800 .row833 small:empty,.ph831 .review800 .stack800>div:empty{display:none}
 .ph831 .review800 .row833 button.pd-control{width:100%!important;min-width:0!important;padding:4px 6px!important}
 .ph831 .review800 .stack800{gap:0}
 .ph831 .review800 .stack800>div{margin-top:8px}
 .ph831 .review800 .stack800>.row833{border-top:1px solid var(--rule831);padding-top:8px}
 .ph831 .review800 .history800{font-size:12px;line-height:1.5}
 .ph831 .review800 .history800 span+span:before{content:'  /  ';white-space:pre;color:var(--text-muted)}
 @container(max-width:370px){
  .ph831 .review800 .row833{grid-template-columns:minmax(0,1fr) 116px;gap:6px}
  .ph831 .review800 .row833 button.pd-control{font-size:12px!important;padding-inline:2px!important}
 }
 @container(max-width:270px){.ph831 .review800 .row833{grid-template-columns:minmax(0,1fr)}}
 .ph831 .review800 .history800,.ph831 .later661{max-height:24vh;overflow:auto}
 .ph831 .stack800 .warning800{white-space:normal}
 .ph831 .system831 .catalog831{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:0 20px}
 .ph831 .catalog831 strong{color:var(--mint831)}
 .ph831 .system831 progress{height:5px;accent-color:var(--lav831);width:100%}
 @media(max-width:480px){.ph831 .metrics831{grid-template-columns:repeat(2,minmax(0,1fr))}.ph831 .metrics831 strong{font-size:14px}.ph831 .imageRow831{gap:6px}.ph831 .thumb831{width:34px;height:44px}}
 `})
}
function metrics831(host,items){
 host.empty();host.addClass('metrics831')
 for(const [key,value] of items){
  const el=host.createDiv()
  el.createEl('small',{text:key});el.createEl('strong',{text:String(value)})
 }
}
function action831(h,t,fn){
 const b=button(h,t,fn);b.addClass('primary831');return b
}
function inventory831(host,rows){
 const items=rows.map(s=>s.match(/^(.+) · (\d+) ISBNs?$/)).filter(Boolean)
 if(!items.length)return
 host.createEl('small',{cls:'eyebrow831',text:'Editoras · última consulta'})
 const grid=host.createDiv({cls:'catalog831'})
 for(const [,name,count] of items){
  const row=grid.createDiv({cls:'pair831'})
  row.createEl('span',{text:name});row.createEl('strong',{text:Number(count).toLocaleString('pt-BR')})
 }
}
function unresolvedLinks981(d){
 return Object.entries(d.app.metadataCache?.unresolvedLinks||{}).filter(([p,o])=>!p.startsWith('Sistema/')&&Object.keys(o).length)
}
function checkLinks831(d){
 const all=unresolvedLinks981(d)
 if(!all.length)return new Notice('Nenhum link sem destino no índice atual.')
 const b=new Modal(d.app),host=b.contentEl
 utility618(b);b.titleEl.setText('Links sem destino');skin831(b,'link')
 metrics831(host.createDiv(),[['Arquivos',all.length],['Destinos',new Set(all.flatMap(([,o])=>Object.keys(o))).size]])
 const list=host.createDiv({cls:'scroll831'})
 for(const [p,o] of all){
  const row=list.createDiv({cls:'imageRow831'}),text=row.createDiv()
  text.createEl('strong',{text:p.split('/').pop().replace(/\.md$/,'')})
  text.createEl('small',{text:Object.keys(o).join(' · ')})
  button(row,'Abrir',()=>{b.close();d.app.workspace.openLinkText(p,'')})
 }
 b.open()
}
const mediaPath830=p=>/^Anexos\/(Capas|Retratos)\/[^/]+\.(?:jpe?g|png|webp)$/i.test(p)
const pathKey830=p=>hash141(p.normalize('NFC'))
const mb830=n=>n<1000000?Math.round(n/1000)+' KB':(n/1e6).toFixed(1).replace('.',',')+' MB'
const temp830=d=>root140(d)+'/phantasmagoria-imagens-830'
const list830=v=>v.getFiles().filter(f=>mediaPath830(f.path))
function marked830(d){
 if(!d.known830)d.known830=new Set(d.settings.optimized830||[])
 return d.known830
}
async function mark830(d,ids){
 const set=marked830(d)
 for(const id of ids)set.add(id)
 d.settings.optimized830=[...set]
 if(await d.save()===false)throw Error('Não foi possível guardar a proteção contra recompressão.')
}
async function auto830(v,blob,portrait,flex=true,logo=false){
 const d=storageCore830.get(v)
 if(!d||!d.settings||d.settings.autoImages830===false||!ext830(blob)||blob.size<16384)return blob
 try{
  const bytes=await blob.arrayBuffer()
  if(marked830(d).has(await sum830(bytes)))return blob
  const out=await encode830(bytes,ext830(blob),portrait,flex,logo)
  if(out){
   const key=await sum830(out.bytes)
   if(!marked830(d).has(key))await mark830(d,[key])
   return new Blob([out.bytes],{type:mime830[out.ext]})
  }
 }catch{}
 return blob
}
async function protected830(d,why985){
 const {ad,undo,pending}=txFiles260(d)
 if(await ad.exists(pending))throw Error('Conclua a recuperação do Registro Rápido primeiro.')
 const protectedPaths=new Set()
 if(await ad.exists(undo))for(const item of txRead260(await ad.read(undo))){
  protectedPaths.add(item.path)
  why985?.set(item.path,item)
 }
 const old=log150(d)
 if(await ad.exists(old))for(const entry of JSON.parse(await ad.read(old))?.files||[]){
  protectedPaths.add(entry.path)
  why985?.set(entry.path,'lote')
 }
 return protectedPaths
}
async function saved830(d){
 const ad=d.app.vault.adapter,dir=temp830(d)
 if(!await ad.exists(dir))return []
 const list=[]
 for(const file of (await ad.list(dir)).files){
  if(!file.startsWith(dir+'/'))continue
  const m=/^([0-9a-f]{64})-([0-9a-f]{64})-([0-9a-f]{64})\.bin$/.exec(file.slice(dir.length+1))
  if(m)list.push({file,key:m[1],before:m[2],after:m[3]})
 }
 return list
}
async function audit830(d,job,report){
 const v=d.app.vault,files=job.files,blocked=await protected830(d)
 const saved=await saved830(d),reserved=new Set(saved.map(r=>r.key))
 for(const item of saved)if(await v.adapter.exists(item.file+'.json'))reserved.add(pathKey830(parseState800(await v.adapter.read(item.file+'.json')).to))
 if(!job.idx)job.idx=await index831(d,job)
 const {refs,logos,unsafe,notes}=job.idx
 for(;job.i<files.length;job.i++){
  if(job.pause||document.hidden)return
  const f=files[job.i],path=f.path
  report(job.i+1,files.length)
  if(!mediaPath830(path))continue
  const portrait=/^Anexos\/Retratos\//i.test(path)
  if(!refs.has(path)&&!blocked.has(path)&&!reserved.has(pathKey830(path)))job.orphans.push(path)
  if(f.stat.size>20971520){job.skipped++;continue}
  try{
   const bytes=await v.readBinary(f),before=await sum830(bytes)
   if(job.seen.has(before))job.dupes.push([job.seen.get(before),path])
   else job.seen.set(before,path)
   if(blocked.has(path)||reserved.has(pathKey830(path))||marked830(d).has(before))continue
   const ext=path.split('.').pop().toLowerCase().replace('jpeg','jpg')
   const logo=logos.has(path),flex=!unsafe.has(path)&&notes.has(path)&&!notes.get(path).some(n=>blocked.has(n.path))&&!v.getFiles().some(t=>t.path.startsWith('Anexos/Originais/'+f.name+'.'))
   const out=await encode830(bytes,ext,portrait,flex,logo)
   if(out)job.rows.push({path,portrait,ext,logo,flex,format:out.ext,notes:notes.get(path),before,after:await sum830(out.bytes),size:bytes.byteLength,small:out.bytes.byteLength,width:out.width,height:out.height,use:true})
  }catch{job.skipped++}
  if(job.i%10===0)await new Promise(r=>setTimeout(r,10))
 }
 job.complete=true
}
function job830(d){
 return {files:list830(d.app.vault).sort((a,b)=>b.stat.size-a.stat.size),refs:new Set(),i:0,rows:[],seen:new Map(),orphans:[],dupes:[],skipped:0,pause:false}
}
async function lock830(d,fn){
 if(d.sync800?.busy||d.cards230||d.lock150||d.updating||d.restart140)throw Error('Aguarde a operação atual terminar.')
 return txRun260(d,fn)
}
async function change830(d,rows,job,report){
 return lock830(d,async()=>{
  const v=d.app.vault,ad=v.adapter,dir=temp830(d),blocked=await protected830(d)
  if(!await ad.exists(dir))await ad.mkdir(dir)
  const occupied=new Set((await saved830(d)).map(r=>r.key))
  const idx=rows.some(r=>r.format!==r.ext)?await index831(d):null
  if(idx)for(const r of rows)if(r.format!==r.ext&&(idx.unsafe.has(r.path)||!eq800(idx.notes.get(r.path),r.notes)||r.notes.some(n=>blocked.has(n.path))))throw Error('Os vínculos mudaram. Analise novamente.')
  await mark830(d,rows.map(r=>r.after))
  let i=0
  for(const r of rows){
   if(job.pause||document.hidden)break
   report(++i,rows.length)
   const {path,before,after}=r,key=pathKey830(path),f=v.getAbstractFileByPath(path)
   if(!mediaPath830(path)||!f||f.path!==path||blocked.has(path)||occupied.has(key))throw Error('Arquivo em uso ou alterado. Analise novamente.')
   const raw=await v.readBinary(f)
   if(await sum830(raw)!==before)throw Error('A imagem mudou. Analise novamente.')
   const out=await encode830(raw,r.ext,r.portrait,r.flex,r.logo)
   if(job.pause||document.hidden)break
   if(!out||await sum830(out.bytes)!==after)throw Error('O resultado mudou. Analise novamente.')
   const file=dir+'/'+key+'-'+before+'-'+after+'.bin'
   if(await ad.exists(file))throw Error('Já existe uma cópia de recuperação.')
   try{
    await ad.writeBinary(file,raw)
    if(await sum830(await ad.readBinary(file))!==before)throw Error()
   }catch{
    // A ficha ainda não foi tocada. Só remover uma cópia incompleta recém-criada.
    try{if(await ad.exists(file)&&await sum830(await v.readBinary(f))===before&&await sum830(await ad.readBinary(file))!==before)await ad.remove(file)}catch{}
    throw Error('Não foi possível conferir a cópia. A imagem foi preservada. Confira o espaço livre.')
   }
   if(f.path!==path||v.getAbstractFileByPath(path)!==f||await sum830(await v.readBinary(f))!==before||f.path!==path)throw Error('A imagem mudou antes da gravação.')
   if(out.ext!==r.ext){
    await migrate831(d,r,idx,f,file,out)
    r.done=true;occupied.add(key);continue
   }
   try{
    await v.modifyBinary(f,out.bytes)
    if(await sum830(await v.readBinary(f))!==after)throw Error()
   }catch{
    // Só reverter automaticamente uma gravação truncada do próprio resultado.
    const current=await v.readBinary(f),view=new Uint8Array(out.bytes)
    if(f.path===path&&v.getAbstractFileByPath(path)===f&&current.byteLength<view.length&&
       new Uint8Array(current).every((b,i)=>view[i]===b)&&await sum830(await v.readBinary(f))===await sum830(current)){
     await v.modifyBinary(f,raw)
     if(await sum830(await v.readBinary(f))===before)throw Error('Gravação interrompida. A imagem anterior foi restaurada.')
    }
    throw Error('Gravação interrompida. Confira as cópias de recuperação antes de continuar.')
   }
   r.done=true;occupied.add(key)
  }
 })
}
async function recover830(d,items,restore,report,check985){
 return lock830(d,async()=>{
  const v=d.app.vault,ad=v.adapter,files=new Map(list830(v).map(f=>[pathKey830(f.path),f]))
  const blocked=await protected830(d),valid=new Set((await saved830(d)).map(r=>r.file))
  let n=0,left=0,idx
  for(const item of items){
   report(++n,items.length)
   const {file,key,before,after}=item,f=files.get(key)
   if(valid.has(file)&&await ad.exists(file+'.json')){
    if(check985)throw Error('A conversão precisa ser conferida em Otimizar Armazenamento.')
    idx??=await index831(d)
    if(!await reverse831(d,item,restore,idx,blocked))left++
    continue
   }
   if(!valid.has(file)||!f||blocked.has(f.path)){left++;continue}
   const raw=await ad.readBinary(file),now=await sum830(await v.readBinary(f))
   if(!mediaPath830(f.path)||pathKey830(f.path)!==key||await sum830(raw)!==before||![before,after].includes(now)){left++;continue}
   if(restore&&now===after){
    if(pathKey830(f.path)!==key||await sum830(await v.readBinary(f))!==after){left++;continue}
    if(check985)await check985(f)
    await v.modifyBinary(f,raw)
   }
   if(await sum830(await v.readBinary(f))!==(restore?before:now)){left++;continue}
   await ad.remove(file)
  }
  return left
 })
}
async function compare830(d,r){
 const v=d.app.vault,f=v.getAbstractFileByPath(r.path)
 const raw=await v.readBinary(f)
 if(await sum830(raw)!==r.before)throw Error('A imagem mudou. Analise novamente.')
 const out=await encode830(raw,r.ext,r.portrait,r.flex,r.logo)
 if(!out||await sum830(out.bytes)!==r.after)throw Error('A prévia mudou.')
 const box=new Modal(d.app),body=box.contentEl,bar=body.createDiv({cls:'ph-foot'})
 utility618(box);box.titleEl.setText(f.name);skin831(box,'scan-eye')
 const view=body.createDiv(),img=panelImage(view)
 view.style.cssText='overflow:auto;max-height:58vh'
 const urls=[raw,out.bytes].map((b,i)=>URL.createObjectURL(new Blob([b],{type:mime830[i?out.ext:r.ext]})))
 let side=0,zoom=false
 const draw=()=>{
  img.style.cssText='display:block;height:auto;max-width:none;margin:auto;width:'+(zoom?r.width+'px':'100%')
  img.src=urls[side]
  toggle.setText(side?'Ver original':'Ver resultado');size.setText(zoom?'Ajustar':'Ampliar')
  note.setText((side?'Resultado · ':'Original · ')+mb830(side?r.small:r.size))
 }
 const toggle=button(bar,'Ver resultado',()=>{side=1-side;draw()}),size=button(bar,'Ampliar',()=>{zoom=!zoom;draw()}),note=body.createEl('small')
 box.onClose=()=>urls.forEach(u=>URL.revokeObjectURL(u));draw();box.open()
}
function storage830(d,reviewClosed981){
 if(d.panel830){new Notice('Aguarde a pausa da otimização.');return}
 const v=d.app.vault,box=new Modal(d.app),root=box.contentEl
 utility618(box);box.titleEl.setText('Otimizar Armazenamento')
 skin831(box,'hard-drive');root.addClass('storage830')
 root.createEl('style',{text:`
 .storage830{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;overflow:auto;max-height:74dvh;overflow-wrap:anywhere}
 .storage830 :is(.row830,label){display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 .storage830 label{min-height:34px}.storage830 label span{flex:1;min-width:0}
 .storage830 .section830{display:grid;gap:8px;min-width:0;border-top:1px solid var(--background-modifier-border);padding-top:10px}
 .storage830 small{color:var(--text-muted)}.storage830 progress{width:100%;accent-color:#71bba8}
 .storage830 button{min-height:34px;white-space:normal;height:auto}
 .storage830 .total830{color:var(--mint,#71bba8);font-weight:600}.storage830 summary{cursor:pointer}
 .storage830 .items830{max-height:30vh;overflow:auto;font-size:13px}
 `})
 const info=root.createDiv(),backups=root.createEl('small'),holding=root.createDiv({cls:'actions831'})
 const opt=root.createEl('label'),auto=check343(opt);opt.createEl('span',{text:'Otimizar novas imagens automaticamente'})
 auto.checked=d.settings.autoImages830!==false
 auto.onchange=async()=>{
  const old=d.settings.autoImages830
  d.settings.autoImages830=auto.checked
  if(await d.save()===false){d.settings.autoImages830=old;auto.checked=old!==false}
 }
 root.createEl('small',{text:'Capas até 1.600 px · Retratos até 1.000 px · Logos até 800 px'})
 const actions=root.createDiv({cls:'row830'}),status=root.createDiv({attr:{role:'status'}}),progress=root.createEl('progress')
 status.addClass('notice831');actions.addClass('actions831')
 const results=root.createDiv(),recovery=root.createDiv()
 let job=d.job830,closed=false,busy=false
 const quick=button(actions,'Revisar Vínculos',()=>run(async()=>{
  const idx=await index831(d),protectedSet=await protected830(d),saved=await saved830(d)
  const reserved=new Set(saved.map(r=>r.key))
  for(const item of saved)if(await v.adapter.exists(item.file+'.json'))reserved.add(pathKey830(parseState800(await v.adapter.read(item.file+'.json')).to))
  const paths=list830(v).filter(f=>!idx.refs.has(f.path)&&!protectedSet.has(f.path)&&!reserved.has(pathKey830(f.path))).map(f=>f.path)
  if(!paths.length)return 'Todas as imagens disponíveis têm vínculo.'
  if(job)job.orphans=paths
  d.empty831=idx.empty
  if(!closed)review831(d,paths,false,reset)
  return paths.length+' imagens para revisão'
 },false))
 const scan=action831(actions,'Analisar Imagens',()=>run(async()=>{
  d.empty831=null
  if(!job||job.complete)job=d.job830=job830(d)
  job.pause=false
  await audit830(d,job,report('Analisando'))
  return job.complete?job.files.length+' imagens verificadas'+(job.skipped?' · '+job.skipped+' ignoradas':''):'Análise pausada'
 }))
 const pause=button(actions,'Pausar',()=>{if(job)job.pause=true;pause.disabled=true})
 function report(label){return (i,n)=>{progress.max=n;progress.value=i;status.setText(label+' · '+i+' / '+n)}}
 async function run(fn,pausable=true){
  if(busy||closed||d.comparing830)return
  busy=true;quick.hidden=true;d.panel830=true;auto.disabled=scan.disabled=true
  results.empty();recovery.empty();pause.hidden=!pausable;pause.disabled=false;progress.hidden=false
  try{status.setText(await fn()||'')}
  catch(e){status.setText(e.message||'Confira o espaço disponível e tente novamente.')}
  finally{
   busy=false;quick.hidden=false;auto.disabled=scan.disabled=false;pause.hidden=progress.hidden=true
   if(closed)d.panel830=false;else refresh().catch(e=>status.setText(e.message))
  }
 }
 function show(){
  results.empty()
  scan.setText(job&&!job.complete?'Retomar Análise':job?'Analisar Novamente':'Analisar Imagens')
  if(!job?.complete)return
  const rows=job.rows.filter(r=>!r.done)
  const area=results.createDiv({cls:'section830'})
  const total=area.createDiv({cls:'total830'}),space=area.createEl('small')
  const boxes=[]
  const selected=()=>rows.filter(r=>r.use)
  function update(){
   const list=selected(),gain=list.reduce((n,r)=>n+r.size-r.small,0)
   total.setText(list.length+' selecionadas · economia de '+mb830(gain))
   space.setText('Reserve '+mb830(list.reduce((n,r)=>n+r.size,0))+' para cópias reversíveis. Libere o espaço após conferir o resultado.')
   for(const [input,group] of boxes){input.checked=group.every(r=>r.use);input.indeterminate=!input.checked&&group.some(r=>r.use)}
   apply.disabled=!list.length
  }
  for(const [name,portrait] of [['Capas',false],['Retratos',true]]){
   const group=rows.filter(r=>r.portrait===portrait)
   if(!group.length)continue
   const line=area.createEl('label'),all=check343(line)
   boxes.push([all,group]);all.onchange=()=>{group.forEach(r=>r.use=all.checked);update()}
   line.createEl('span',{text:name+' · '+group.length+' · '+mb830(group.reduce((n,r)=>n+r.size-r.small,0))})
   const review=button(area,'Revisar '+name.toLowerCase(),()=>{
    const dialog=new Modal(d.app),pane=dialog.contentEl
    dialog.titleEl.setText(name+' · '+group.length);utility618(dialog);skin831(dialog,'images');pane.addClass('storage830')
    const offset=boxes.length
    dialog.onClose=()=>{boxes.splice(offset);update()}
    for(const r of group){
     const row=pane.createDiv({cls:'row830'}),thumb=picture831(v,row,r.path),label=row.createEl('label'),input=check343(label)
     label.style.cssText='flex:1;min-width:0';label.createEl('span',{text:name831(r.path)+' · '+r.format.toUpperCase()+' · '+r.width+' × '+r.height+' · '+mb830(r.size)+' → '+mb830(r.small)})
     input.checked=r.use;boxes.push([input,[r]]);input.onchange=()=>{r.use=input.checked;update()}
     const compare=button(row,'Comparar',async()=>{
      if(d.comparing830||busy)return
      d.comparing830=true;compare.disabled=true
      try{await compare830(d,r)}catch(e){status.setText(e.message)}
      finally{d.comparing830=false;compare.disabled=false}
     })
    }
    dialog.open()
   })
  }
  const apply=action831(area,'Otimizar Seleção',async()=>{
   const picked=selected()
   if(busy||d.comparing830||!picked.length||!await ask(d.app,'Otimizar '+picked.length+' imagens?','Confira as capas antes de liberar as cópias. Mantenha o Obsidian aberto e evite editar as imagens em outro aparelho.'))return
   run(async()=>{
    job.pause=false
    await change830(d,picked,job,report('Otimizando'))
    const done=picked.filter(r=>r.done)
    return (done.length===picked.length?'Concluído':'Pausado')+' · '+done.length+' imagens · '+mb830(done.reduce((n,r)=>n+r.size-r.small,0))+' a menos em Anexos'
   })
  },true)
  update()
  if(!rows.length){area.empty();area.createEl('small',{text:'Nenhuma outra imagem elegível nesta análise.'})}
  const extras=results.createDiv({cls:'actions831'})
  if(job.orphans.length)action831(extras,'Revisar sem vínculo · '+job.orphans.length,()=>review831(d,job.orphans,false,reset))
  if(job.dupes.length)button(extras,'Duplicatas · '+job.dupes.length,()=>{
   const m=new Modal(d.app);m.titleEl.setText('Duplicatas exatas');utility618(m);skin831(m,'copy')
   for(const pair of job.dupes)m.contentEl.createDiv({cls:'pair831',text:pair.map(name831).join(' · ')})
   m.open()
  })
 }
 function reset(linked){if(!linked)job=d.job830=null;status.setText(linked?'Vínculo atualizado.':'Analise novamente para conferir os vínculos.');refresh().catch(e=>status.setText(e.message))}
 async function refresh(){
  if(closed||busy)return
  show()
  const files=v.getFiles(),size=prefix=>mb830(files.reduce((n,f)=>n+(f.path.startsWith('Anexos/'+prefix)?f.stat.size:0),0))
  metrics831(info,[['Anexos',size('')],['Capas',size('Capas/')],['Retratos',size('Retratos/')],['Originais',size('Originais/')]])
  holding.empty()
  const isolated=files.filter(f=>f.path.startsWith(quarantine831)&&mediaPath830(f.path.replace(quarantine831,'Anexos/'))).map(f=>f.path)
  if(isolated.length)button(holding,'Quarentena · '+isolated.length,()=>review831(d,isolated,true,reset))
  else holding.style.display='none'
  if(isolated.length)holding.style.removeProperty('display')
  holding.hidden=!isolated.length
  const saved=await saved830(d)
  if(closed||busy)return
  recovery.empty()
  if(saved.length){
   const area=recovery.createDiv({cls:'section830'})
   area.createEl('strong',{text:'Cópias reversíveis · '+saved.length})
   area.createEl('small',{text:'As cópias temporárias ainda ocupam espaço no vault. Liberar mantém as imagens otimizadas e encerra a opção de desfazer.'})
   const line=area.createDiv({cls:'row830'})
   for(const restore of [true,false]){
    button(line,restore?'Desfazer Otimização':'Liberar Espaço',async()=>{
     if(!await ask(d.app,restore?'Restaurar as imagens anteriores?':'Excluir as cópias temporárias?',restore?'Todas as imagens ainda compatíveis voltarão à qualidade anterior.':'Esta ação é permanente. As imagens otimizadas serão mantidas. A pasta Originais e os backups de atualização serão preservados.'))return
     run(async()=>{
      const left=await recover830(d,saved,restore,report(restore?'Restaurando':'Liberando'))
      d.job830=job=null
      return (restore?'Restauradas ou já originais':'Cópias liberadas')+' · '+(saved.length-left)+(left?' · '+left+' preservadas por divergência':'')
     },false)
    })
   }
  }
  try{
   const paths=await backups140(d)
   let bytes=0
   for(const p of paths){if(closed||busy)return;bytes+=(await v.adapter.stat(p))?.size||0}
   backups.setText('Backups de atualização · '+paths.length+(paths.length===1?' arquivo · ':' arquivos · ')+mb830(bytes))
  }catch{backups.setText('Tamanho dos backups indisponível.')}
 }
 box.onClose=()=>{closed=true;if(job)job.pause=true;if(!busy)d.panel830=false;if(typeof reviewClosed981==='function')reviewClosed981()}
 d.panel830=true;progress.hidden=pause.hidden=true
 box.open();refresh().catch(e=>status.setText(e.message))
}
function coverExt573(blob){return '.'+(ext830(blob)||'jpg')}
async function naturalCover261(blob){
 if(blob.type==='image/jpeg')return blob
 return readCover261(blob,async(img,w,h)=>{
  const cv=document.createElement('canvas'),s=Math.min(1,2400/Math.max(w,h))
  cv.width=Math.round(w*s);cv.height=Math.round(h*s)
  const ctx=cv.getContext('2d')
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,cv.width,cv.height)
  try{return await jpeg261(cv,alpha573(cv))}finally{cv.width=cv.height=1}
 })
}
function jpeg261(canvas,alpha=false,quality=.96){
 return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(Error('Não foi possível salvar o recorte.')),alpha?'image/png':'image/jpeg',quality))
}
// Projeção do retângulo de destino no quadrilátero original. Só amostra pixels da imagem.
async function rectify261(bytes,points,ratio){
 if(!Array.isArray(points)||points.length!==4||!points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=100))||
   ratio!==undefined&&(!Number.isFinite(ratio)||ratio<=0))throw Error('Confira os quatro cantos e a proporção da capa.')
 return readCover261(bytes,async(im,w,h)=>{
  const corners=points.map(([x,y])=>[x*w/100,y*h/100])
  const A=corners[0],B=corners[1],C=corners[2],D=corners[3]
  const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  const width=(len(A,B)+len(D,C))/2,height=(len(A,D)+len(B,C))/2
  if(width<64||height<64)throw Error('A frente selecionada é pequena demais.')
  for(let i=0;i<4;i++){
   const p=corners[i],q=corners[(i+1)%4],r=corners[(i+2)%4]
   if((q[0]-p[0])*(r[1]-q[1])-(q[1]-p[1])*(r[0]-q[0])<1)throw Error('Confira a ordem dos quatro cantos.')
  }
  const aspect=ratio??width/height
  const s=Math.min(1,2400/Math.max(w,h))
  const src=document.createElement('canvas'),dest=document.createElement('canvas')
  try{
   const sw=src.width=Math.round(w*s),sh=src.height=Math.round(h*s)
   const oh=Math.floor(Math.min(height,width/aspect,2400,2400/aspect)),ow=Math.round(oh*aspect)
   if(Math.min(oh,ow)<64)throw Error('Confira as dimensões da frente da capa.')
   dest.width=ow;dest.height=oh
   const ctx=src.getContext('2d'),out=dest.getContext('2d')
   ctx.fillStyle='white';ctx.fillRect(0,0,sw,sh);ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,sw,sh)
   const data=ctx.getImageData(0,0,sw,sh).data,frame=out.createImageData(ow,oh),pixels=frame.data
   const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=corners.map(([x,y])=>[x*sw/w,y*sh/h])
   const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3
   const det=(x1-x2)*(y3-y2)-(x3-x2)*(y1-y2)
   const g=(dx*(y3-y2)-dy*(x3-x2))/det,k=(dy*(x1-x2)-dx*(y1-y2))/det
   const a=x1-x0+g*x1,b=x3-x0+k*x3,c=y1-y0+g*y1,d=y3-y0+k*y3
   for(let j=0;j<oh;j++)for(let i=0;i<ow;i++){
    const u=(i+.5)/ow,v=(j+.5)/oh,z=1+g*u+k*v
    const x=Math.min(sw-1,Math.max(0,(a*u+b*v+x0)/z-.5)),y=Math.min(sh-1,Math.max(0,(c*u+d*v+y0)/z-.5))
    const l=Math.floor(x),t=Math.floor(y),fx=x-l,fy=y-t
    const tl=4*(t*sw+l),tr=tl+(l+1<sw?4:0),step=t+1<sh?4*sw:0,target=4*(j*ow+i)
    for(let ch=0;ch<3;ch++){
     const upper=(1-fx)*data[tl+ch]+fx*data[tr+ch]
     const lower=(1-fx)*data[tl+step+ch]+fx*data[tr+step+ch]
     pixels[target+ch]=upper*(1-fy)+lower*fy
    }
    pixels[target+3]=255
   }
   out.putImageData(frame,0,0)
   return {bytes:await (await jpeg261(dest)).arrayBuffer(),ext:'jpg'}
  }finally{src.width=src.height=dest.width=dest.height=1}
 })
}

async function crop(app,blob,info,done){
 if(blob.size>20*1024*1024)return new Notice('Escolha uma imagem de até 20 MB.')
 const url=URL.createObjectURL(blob),im=new Image()
 try{im.src=url;await im.decode()}catch{URL.revokeObjectURL(url);return new Notice('Imagem inválida. Escolha um arquivo JPEG, PNG ou WebP.')}
 const box=new Modal(app),root=box.contentEl
 box.titleEl.setText(info.logo202?'Ajustar Logotipo':info.portrait?'Ajustar Retrato':'Ajustar Capa')
 root.addClass('v-crop');root.addClass('crop270')
 root.createEl('style',{text:`
 .crop270{display:grid;gap:8px;max-height:76vh;overflow:auto}
 .crop270 .cropChoices270{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
 .crop270 .cropChoices270.cropShapes270{grid-template-columns:repeat(3,minmax(0,1fr))}
 .crop270 .cropChoices270 button.pd-control{width:100%!important;min-width:0!important;height:auto!important;min-height:34px!important;padding:5px!important;border:1px solid var(--background-modifier-border)!important;background:transparent!important;white-space:normal!important;box-shadow:none!important;color:var(--text-muted)!important;font-size:12px!important;border-radius:6px!important;transition:background 150ms ease,border-color 150ms ease}
 .crop270 .cropChoices270 button.pd-control[aria-pressed=true]{color:#b58af9!important;border-color:#b58af980!important;background:#b58af911!important}
 .crop270 .cropChoices270 button.pd-control:focus-visible{outline:1px solid #b58af9;outline-offset:2px}
 .crop270 canvas{width:min(100%,260px,34vh);height:auto;max-height:none;margin:0 auto;border-radius:6px}
 .crop270 .cropControls270{display:grid;gap:0}
 .crop270 .cropControls270 label{min-height:31px}
 .crop270 .cropControls270 input[type=range]{accent-color:var(--interactive-accent,#b58af9)}
 .crop270 .cropSave270{display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--background-modifier-border);padding-top:8px}
 .crop270 .cropSave270 button.pd-control{min-height:34px!important}
 `})
 let shape=artShape270(info.shape267),soft=!!info.logo202
 const W=800
 let H=unitArt270(shape)?800:1120
 const canvas=root.createEl('canvas');canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d'),originalW=im.naturalWidth,originalH=im.naturalHeight
 function geometry(){
  const angle=Number(rotation.value)*Math.PI/180,cos=Math.abs(Math.cos(angle))<1e-12?0:Math.cos(angle),sin=Math.abs(Math.sin(angle))<1e-12?0:Math.sin(angle)
  const ac=Math.abs(cos),as=Math.abs(sin)
  return {angle,cos,sin,ac,as,w:originalW*ac+originalH*as,h:originalW*as+originalH*ac}
 }
 function drawOriented(target,cx,cy,scale,g){
  target.save();target.translate(cx,cy);target.rotate(g.angle)
  target.drawImage(im,-originalW*scale/2,-originalH*scale/2,originalW*scale,originalH*scale)
  target.restore()
 }
 const shapeBar=root.createDiv({cls:'cropChoices270 cropShapes270'}),modeBar=root.createDiv({cls:'cropChoices270'})
 const controls=root.createDiv({cls:'cropControls270'})
 function slider(name,min,max,val){
  const label=controls.createEl('label',{text:name}),input=label.createEl('input')
  Object.assign(input,{type:'range',min,max,step:1,value:val});input.oninput=paint;return input
 }
 const zoom=slider('Zoom',100,350,100),x=slider('Horizontal',0,100,50),y=slider('Vertical',0,100,50)
 const rotation=slider('Rotação',-180,180,0),blur=slider('Desfoque',2,14,7)
 const backdrop=document.createElement('canvas');backdrop.width=160;backdrop.height=H/5
 const sample=backdrop.getContext('2d')
 if(!info.portrait&&blob.type!=='image/jpeg')sample.drawImage(im,0,0,backdrop.width,backdrop.height)
 const clear=!info.portrait&&blob.type!=='image/jpeg'&&alpha573(backdrop)
 if(clear)zoom.min=50
 let cachedRadius=0,cachedRotation=null
 function coverScale(width,height,g){
  return Math.max((width*g.ac+height*g.as)/originalW,(width*g.as+height*g.ac)/originalH)
 }
 function softBackground(g){
  const r=Number(blur.value),bw=backdrop.width,bh=backdrop.height
  if(r!==cachedRadius||g.angle!==cachedRotation){
   const c=backdrop.getContext('2d'),s=1.1*coverScale(bw,bh,g)
   c.fillStyle='#14121a';c.fillRect(0,0,bw,bh)
   c.imageSmoothingQuality='high';drawOriented(c,bw/2,bh/2,s,g)
   const image=c.getImageData(0,0,bw,bh),pixels=image.data,tmp=new Uint8ClampedArray(pixels.length)
   function pass(src,dst,length,lines,step,stride){
    for(let line=0;line<lines;line++)for(let channel=0;channel<4;channel++){
     const start=line*stride+channel;let sum=src[start]*(r+1)
     for(let i=1;i<=r;i++)sum+=src[start+i*step]
     for(let i=0;i<length;i++){
      dst[start+i*step]=sum/(2*r+1)
      sum+=src[start+Math.min(length-1,i+r+1)*step]-src[start+Math.max(0,i-r)*step]
     }
    }
   }
   for(let n=0;n<3;n++){pass(pixels,tmp,bw,bh,4,bw*4);pass(tmp,pixels,bh,bw,bw*4,4)}
   c.putImageData(image,0,0);cachedRadius=r;cachedRotation=g.angle
  }
  ctx.drawImage(backdrop,0,0,W,H)
  const veil=ctx.createLinearGradient(0,0,0,H)
  veil.addColorStop(0,'#09081238');veil.addColorStop(.5,'#09081255');veil.addColorStop(1,'#09081270')
  ctx.fillStyle=veil;ctx.fillRect(0,0,W,H)
 }
 function sizes(g=geometry()){
  const margin=soft?48:0
  // Fit the rotated bounding rectangle, or the invariant diagonal for circular art.
  const fit=shape==='circle'?(W-margin*2)/Math.hypot(originalW,originalH):Math.min((W-margin*2)/g.w,(H-margin*2)/g.h)
  const scale=(soft||clear?fit:coverScale(W,H,g))*+zoom.value/100
  return [g.w*scale,g.h*scale,scale]
 }
 function paint(){
  const g=geometry(),[a,b,scale]=sizes(g)
  let dx=(W-a)*(+x.value/100-.5),dy=(H-b)*(+y.value/100-.5)
  if(!soft&&!clear){
   // In fill mode, keep every crop corner inside the rotated source, even while panning.
   const mx=Math.max(0,(originalW*scale-W*g.ac-H*g.as)/2),my=Math.max(0,(originalH*scale-W*g.as-H*g.ac)/2)
   const tx=Math.max(-mx,Math.min(mx,dx*g.cos+dy*g.sin)),ty=Math.max(-my,Math.min(my,-dx*g.sin+dy*g.cos))
   dx=tx*g.cos-ty*g.sin;dy=tx*g.sin+ty*g.cos
  }
  ctx.clearRect(0,0,W,H);if(info.portrait){ctx.fillStyle='#100f0f';ctx.fillRect(0,0,W,H)}ctx.imageSmoothingQuality='high'
  if(soft)softBackground(g)
  drawOriented(ctx,W/2+dx,H/2+dy,scale,g)
 }
 let drag
 canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,+x.value,+y.value]}
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.onpointermove=e=>{if(!e.isPrimary||!drag)return;const [a,b]=sizes(),s=W/canvas.getBoundingClientRect().width
  if(Math.abs(W-a)>1)x.value=drag[2]+(e.clientX-drag[0])*100*s/(W-a)
  if(Math.abs(H-b)>1)y.value=drag[3]+(e.clientY-drag[1])*100*s/(H-b)
  paint()}
 function reset(){zoom.min=soft?70:clear?50:100;zoom.value=100;x.value=y.value=50;mark();paint()}
 function chooseShape(key){
  shape=artShape270(key);H=unitArt270(shape)?800:1120
  canvas.height=H;backdrop.height=H/5;cachedRadius=0;reset()
 }
 const shapes=artOptions270.map(([key,name])=>[button(shapeBar,name,()=>chooseShape(key)),key])
 const modes=[[clear?'Transparente':'Preencher',false],['Fundo Desfocado',true]].map(([name,key])=>[button(modeBar,name,()=>{soft=key;reset()}),key])
 for(const bar of [shapeBar,modeBar])bar.setAttribute('role','group')
 shapeBar.setAttribute('aria-label','Forma da imagem');modeBar.setAttribute('aria-label','Enquadramento')
 function mark(){
  canvas.style.borderRadius=artRadius270(shape,'6px')
  for(const [b,k] of shapes)b.setAttribute('aria-pressed',String(shape===k))
  for(const [b,k] of modes)b.setAttribute('aria-pressed',String(soft===k))
  blur.parentElement.style.setProperty('display',soft?'grid':'none','important')
 }
 const warning261=!info.portrait&&selectedArt261.get(blob)?.warning
 if(warning261)root.createEl('small',{text:warning261})
 const bar=root.createDiv({cls:'cropSave270 ph-foot'})
 const encode=async()=>{
  const out=await jpeg261(canvas,!soft&&!info.portrait&&alpha573(canvas),.92)
  artShapes270.set(out,shape);return out
 }
 box.onClose=()=>URL.revokeObjectURL(url)
 button(bar,'Cancelar',()=>box.close())
 const save=button(bar,info.logo202?'Usar Logotipo':info.portrait?'Usar Retrato':'Usar Capa',async()=>{
  if(save.disabled)return;save.disabled=true
  try{
   const encoded830=await encode()
   const out=info.preview150?encoded830:await auto830(app.vault,encoded830,!!info.portrait,true,!!info.logo202)
   if(info.preview150){if(info.portrait)done(out,blob);else done(out);box.close();return}
   const v=app.vault
   for(const dir of ['Anexos','Anexos/Capas'])if(!v.getAbstractFileByPath(dir)&&!await v.adapter.exists(dir))await v.createFolder(dir)
   const stem='Anexos/Capas/'+(clean([info.name,info.volume].filter(Boolean).join(' '))||'Capa')
   const bytes=await out.arrayBuffer(),arr=new Uint8Array(bytes);let path=stem+coverExt573(out),i=1
   while(await v.adapter.exists(path)||v.getFiles().some(t=>t.path.startsWith('Anexos/Originais/'+path.split('/').pop()+'.'))){
    const prior=v.getAbstractFileByPath(path)
    if(prior?.stat?.size===bytes.byteLength){const old=new Uint8Array(await v.readBinary(prior));if(arr.every((n,j)=>old[j]===n)){await remember(v,prior,blob);artShapes270.set(prior,shape);done(prior);box.close();return}}
    path=stem+'-'+(++i)+coverExt573(out)
   }
   const f=await v.createBinary(path,bytes);artShapes270.set(f,shape)
   try{await remember(v,f,blob)}catch{new Notice('Corte salvo sem cópia do original.')}
   done(f);box.close();new Notice('Capa importada. Salve a ficha para confirmar.')
  }catch(e){save.disabled=false;new Notice(e.message)}
 },true)
 mark();paint()
 if(info.auto150){try{return await encode()}finally{URL.revokeObjectURL(url)}}
 box.open()
}


















// Relatório local. Os textos livres do diagnóstico e os caminhos nunca são serializados.
function data222(value){
 const raw=Array.isArray(value)?value.filter(x=>typeof x==='string').join('; '):typeof value==='string'||typeof value==='number'?String(value):''
 const s=raw.replace(/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
 return /(?:\\|(?:^|\s)\.{0,2}\/(?=\S)|\b(?:[a-z0-9-]+\.)+[a-z]{2,}\/|[a-z][\w+.-]*:\/\/|www\.|\S+@\S+\.|[\\/][^\s]+[\\/]|\b(?:Obras|Coleções|Autores|Diário|Anexos|Sistema)\/|\.obsidian\b|(?:\.md|\.jpe?g|\.png|\.webp|\.(?:pdf|txt|ogg|mp3|mp4|zip|svg|gif|json|csv))\b|\[\[|\b(?:gh[pousr]_|github_pat_|sk-|bearer\s|token\b|api[_-]?key\b)|<[^>]+>)/i.test(s)?'':s.slice(0,160)
}
// Exportar apenas motivos públicos. Detalhes livres podem conter nomes, caminhos ou anotações.
const reasons222=new Set([
 'Início posterior à conclusão','Ano de consumo futuro','Vínculo entre perfis diferentes','Coleção repetida na ficha',
 'ASIN inválido','Link de compra inválido','Identificador de histórico repetido entre obras',
 'Avaliação fora dos intervalos de meia estrela','Percentual de conclusão inválido','Retrato sem vínculo','Texto provisório nos metadados',
 'Conferir horário no histórico','Conferir avaliação no histórico','Data futura no histórico',
 'Avaliação divergente do histórico','Conferir médias de episódios e temporadas',
 'Duração manual divergente da derivada','Data de fundação ou encerramento inválida',
 'Encerramento anterior à fundação','Datas de lançamento','Datas de autoria · Wikidata',
 'Histórico · horários ausentes','Histórico · marcações desfeitas','Histórico · registros ausentes',
 'Duração audiovisual ausente','Duração episódica incompleta','Duração ou extensão ausente','Código de Produto inválido','Total de peças inválido','Sem temas','Temas divergentes da coleção','ISSN inválido','ISBN e Sem ISBN incompatíveis','Disponibilidade de ISBN inválida','Autor sem ficha','Autoria sem obra vinculada','Sem sinopse','Capa ausente','Capa sem vínculo','Volumes acima do total','Conferir propriedades e tipo da ficha','Dados inválidos no histórico','Identificador repetido no histórico','Conferir data, situação e progresso','Registro vinculado ausente','Conferir cabeçalho no histórico','Dados incompletos no histórico','Conferir data no histórico','Conferir progresso no histórico','ISBN inválido','Progresso inválido','Total inválido','Avaliação fora da escala','Formato e categoria divergentes','Lançamento inválido','Data biográfica inválida','Datas biográficas invertidas','Foco ausente. Selecione uma obra pela lupa.','Acervo · Tenho e Wishlist marcados','Autoria igual ao estúdio · conferir crédito original','Ficha fora do índice · reverifique após a sincronização','Não foi possível ler a ficha · confira o arquivo','Idioma ausente','Idioma não identificado'])
const fields222=new Set('fabricante|código de produto|total de peças|título|autoria|autor|formato|capa|editora|total de páginas|lançamento|ISBN|idioma|biografia|nacionalidade|nascimento|retrato|fundação|país|logotipo|sinopse'.split('|'))
function reason222(issue){
 const s=String(issue.fields||issue.reason||'')
 if(reasons222.has(s)||/^Avaliação T\d+ divergente do histórico$/.test(s))return s
 const [code,more='']=s.split(' · ')
 if(code==='Falta preencher'){
  const keys=more.split(', ').filter(k=>fields222.has(k))
  if(keys.length)return code+' · '+keys.join(', ')
 }
 if(['Autoria ambígua','Pseudônimo a confirmar','Possível ficha repetida','Tags','Histórico','Código de Produto repetido','Conferir vínculo','ISBN repetido','Possível autoria repetida','Volume repetido','Posição repetida'].includes(code))return code
 if(['Conferir avaliações dos episódios','Conferir exibição','Episódios inconsistentes'].includes(code))return code+(/^T\d+(?: Ep\. \d+)?$/.test(more)?' · '+more:'')
 return 'Revisão manual da ficha'
}
function item222(j,names){
 const {kind,meta222:m={},issue}=j
 const label=new Map([['collection','Coleção'],['work','Obra'],['ph-author',m.organization?'Organização':'Autoria'],['image','Imagem'],['idea','Diário'],['note','Diário'],['thought','Diário'],['quote','Diário']]).get(kind)||'Sistema'
 const tags=[label]
 if(['collection','work'].includes(kind)&&Object.values(categories).flat().includes(m.format))tags.push(m.format)
 if(names&&['work','collection','ph-author'].includes(kind)){
  const title=data222(m.title||j.name)
  if(title)tags.push(title)
  if(kind!=='ph-author'){
   for(const field of ['creator','publisher','platform'])if(data222(m[field]))tags.push(data222(m[field]))
   if(/^\d{1,5}$/.test(m.volume))tags.push('nº '+m.volume)
   if(/^\d{4}(?:-\d\d){0,2}$/.test(m.release))tags.push(m.release)
   if(/^[\d -]{9,18}[\dX]$/i.test(m.isbn))tags.push('ISBN '+m.isbn)
   if(m.productCode)tags.push('Código de Produto '+m.productCode)
   if(Object.hasOwn(languages666,m.language))tags.push(languages666[m.language])
  }
 }
 const how=j.until?'Adiado até '+new Date(j.until).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):j.resolve?'Automático':'Manual'
 // Resumir o desfecho da tentativa sem copiar conteúdo de avisos ou exceções.
 const detail=j.detail?.textContent||''
 const result=/limite de consulta|demorou|429|temporário|indisponível/i.test(detail)?'Consulta indisponível':/interrompida/i.test(detail)?'Consulta interrompida':/não confirmado|sem dados seguros|ambígu|mais de uma edição/i.test(detail)?'Sem correspondência segura':''
 return tags.join(' · ')+'\n   '+how+' — '+reason222(issue)+(result?' · '+result:'')
}

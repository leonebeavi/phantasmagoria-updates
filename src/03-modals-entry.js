class Review extends Modal{
 constructor(core,file){super(core.app);this.core=core;this.file=file}
 async onOpen(){
 const c=this.contentEl,v=this.app.vault,core=this.core
  this.modalEl.addClass('ph-form-modal');c.addClass('ph-form');writing(this)
  try{
   let f=this.file,src=await v.read(f),{m}=splitDoc(src)
   if(m.work700&&!m.hub700){
    const root=index700(core.rows()).by.get(f.path)?.root
    if(!root)throw Error('Confira o vínculo entre as edições antes de editar a resenha.')
    f=this.file=root.f
    src=await v.read(f)
    const hub=splitDoc(src).m
    if(hub.work700!==m.work700||!hub.hub700?.includes(m.edition700))throw Error('As edições mudaram. Reabra a resenha.')
    m=hub
   }
   this.original=src;this.base=signature(src)
   this.titleEl.setText('Resenha · '+titleCase252(m.title||f.basename))
   const existing=!!m.review?.trim(),fields=c.createDiv({cls:'ph-fields'})
   const paper=fields.createDiv({cls:'ph-line ph-wide'})
   const title=formField(paper,'Título Opcional',m.reviewTitle||'')
   const editor=formField(paper,'Minha Resenha',m.review||'',null,'textarea')
   writingPaper1042(title,editor,{edit:existing,wash:'#dfb66310',label:'Minha Resenha',placeholder:'O que você achou da obra?'})
   const foot=c.createDiv({cls:'ph-foot'})
   // Mantém o corpo na única posição dos rascunhos anteriores.
   this.extra={read:()=>({reviewTitle:title.value}),restore:d=>{if(typeof d.reviewTitle==='string')title.value=d.reviewTitle}}
   const draft=draft10(this,['review',f.path],[editor],foot)
   const del=existing?button(foot,'',()=>commit(true)):null
   if(del){del.addClass('p9-trash');setIcon(del,'trash-2');quiet657(del,'Excluir Resenha')}
   button(foot,'Fechar',()=>this.close())
   const save=button(foot,'Salvar',()=>commit(false),true)
   const commit=async remove=>{
    if(save.disabled)return
    const text=editor.value.trim(),heading=title.value.trim()
    if(!remove&&!text)return new Notice(existing?'Escreva a resenha ou use a lixeira para excluí-la.':'Escreva a resenha antes de salvar.')
    save.disabled=true
    if(del)del.disabled=true
    try{
     if(remove){
      if(!await ask(this.app,'Excluir Resenha?','Excluir a resenha de “'+(m.title||f.basename)+'” e o rascunho deste editor? A nota, o histórico e as anotações serão mantidos.'))return
     }else if(this.conflict&&!await ask(this.app,'Salvar sobre a versão atual?','A ficha mudou após o início do rascunho.'))return
     const next={...m}
     if(remove){
      for(const key of reviewFields1042)delete next[key]
     }else{
      next.review=text
      if(heading)next.reviewTitle=heading
      else delete next.reviewTitle
      if(!next.reviewDay){next.reviewDay=date();next.reviewClock=clock()}
      next.reviewEdited=new Date().toISOString()
     }
     await v.process(f,raw=>{
      if(raw!==src)throw Error('A ficha mudou. Copie seu texto e reabra a resenha.')
      // Conserva todo o Markdown da ficha, inclusive o histórico e a formatação manual.
      return raw.replace(/^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/,(_,open,yaml,end)=>open+stringifyYaml(next).trimEnd()+end)
     })
     draft.clear();this.close()
     if(remove&&core.settings.stars12?.some(([path,k])=>path===f.path&&k==='review')){
      core.settings.stars12=core.settings.stars12.filter(([path,k])=>path!==f.path||k!=='review')
      try{if(await core.save()===false)throw Error()}catch{new Notice('Resenha excluída. Não foi possível salvar a mudança nos favoritos.')}
     }
     core.refresh();new Notice(remove?'Resenha excluída.':'Resenha salva.')
    }catch(err){new Notice(err.message)}
    finally{save.disabled=false;if(del)del.disabled=false}
   }
   this.scope?.register(['Mod'],'Enter',()=>{save.click();return false})
  }catch(err){new Notice(err.message);this.close()}
 }
}
const monthLabel=s=>s.slice(5)+'/'+s.slice(0,4);
const inPeriod=(day,range,start,end)=>range==='custom'?String(day).slice(0,7)>=start&&String(day).slice(0,7)<=end:String(day).startsWith(range);
function intervalDialog(app,p,redraw){
 const modal=new Modal(app),c=modal.contentEl;
 modal.modalEl.addClass('ph-form-modal');c.addClass('ph-form');modal.modalEl.addClass('p12-period');modal.titleEl.setText('Período Personalizado');
 const fields=c.createDiv({cls:'ph-fields'}),mode=fields.createDiv({cls:'ph-bar'}),line=fields.createDiv({cls:'ph-line ph-pair'});
 let annual=p.annual||false;
 const inputs=['De','Até'].map((key,i)=>{
 const g=line.createDiv({cls:'p8-date'}),d=(i?p.until:p.since)||(i?date().slice(0,7):date().slice(0,4)+'-01');
 const mo=formField(g,key,d.slice(5),['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'].map((m,i)=>[String(i+1).padStart(2,'0'),m]));
 const yr=numeric(g,'Ano',d.slice(0,4),1000);yr.max='9999';return {mo,yr,g}
 });
 const paint=()=>{mode.empty();for(const [val,label] of [[false,'Meses'],[true,'Anos']])button(mode,label,()=>{annual=val;paint()},annual===val);
 inputs.forEach(({mo,g,yr},i)=>{mo.parentElement.hidden=annual;g.classList.toggle('p8-year',annual);yr.parentElement.firstElementChild.textContent=annual?(i?'Até':'De'):'Ano'})};paint();
 const foot=c.createDiv({cls:'ph-foot'});button(foot,'Cancelar',()=>modal.close());
 const save=button(foot,'Aplicar',()=>{
 if(inputs.some(o=>!o.yr.validity.valid||!/^[1-9]\d{3}$/.test(o.yr.value)))return new Notice('Confira os anos.');
 const [since,until]=inputs.map(({mo,yr},i)=>yr.value+'-'+(annual?(i?'12':'01'):mo.value));
 if(since>until)return new Notice('O início precisa vir antes do fim.');
 Object.assign(p,{since,until,annual,period:'custom',year7:null});modal.close();redraw()
 },true);
 modal.scope?.register(['Mod'],'Enter',()=>{save.click();return false});modal.open()
}

function formatOptions14(el,formats,platforms=false){
 for(const name of authorSections203){
 const list=formats.filter(f=>authorSection203({format:f})===name).sort((a,b)=>a.localeCompare(b,'pt-BR'));
 if(!list.length)continue;
 const group=el.createEl('optgroup');group.label=name;
 if(platforms&&name==='Jogos'){
 group.createEl('option',{value:'Jogo',text:'Jogo · A Definir'})
 for(const value of platforms15)group.createEl('option',{value,text:value})
 }else for(const value of list)group.createEl('option',{value,text:present(value)})
 }
}
const screen21=f=>['Filme','Curta','Série','Minissérie'].includes(f)
const screenChoice21=m=>m.anime174===false?'Filmes':m.anime174===true&&!m.animeAuto21?'Anime':''
const screenEvidence21=m=>m.anime174===true||Number(m.mal174)>0||animeScreen203({format:'Filme',tags:m.tags,genre:m.genre,genres:m.genres,category:m.category})
function screenSave21(m,choice,auto){
 delete m.anime174
 delete m.animeAuto21
 if(!screen21(m.format))return
 if(choice==='Anime'||choice==='Filmes'||choice==='Séries')m.anime174=choice==='Anime'
 else if(auto){m.anime174=true;m.animeAuto21=true}
}
function screenPicker21(row,m,read){
 const field=formField(row,'Aba na Estante',screenChoice21(m),[['','Automática'],['Anime','Anime'],['Filmes','Filmes']])
 const refresh=()=>{
  const info=read()
  field.auto21=!!info.animeAuto21
  field.updateOrder21?.(animeScreen203({...info,anime174:field.value?field.value==='Anime':field.auto21||undefined}))
  row.style.setProperty('display',screen21(info.format)?'grid':'none','important')
  if(screen21(info.format)){
   field.options[0].textContent='Auto · '+authorSection203({...info,anime174:info.animeAuto21?true:undefined})
   field.options[2].textContent=authorSection203({...info,anime174:false})
  }
 }
 field.addEventListener('change',refresh)
 field.refresh21=refresh
 refresh()
 return field
}
function screenLabel21(m){
 return screen21(m.format)&&animeScreen203(m)?m.format+' de anime':m.format
}
function labels32(format){
 if(product570(format))return ['Fabricante','Produção']
 const f=format124(format)
 if(platforms15.includes(f)||f==='Jogo')return ['Desenvolvedora','Publicadora']
 if(f==='Jogo de tabuleiro')return ['Designer','Editora']
 if(f==='Documentário')return ['Diretor','Produtora']
 if(f==='Anime')return ['Autor','Estúdio']
 switch(categoryOf(f)){
 case 'Literatura':case 'Quadrinhos':return ['Autor','Editora']
 case 'Cinema':return ['Diretor','Estúdio']
 case 'Séries':return ['Autor','Produtora']
 case 'Música':return ['Artista','Gravadora']
 case 'Vídeos':return ['Canal','Produtora']
 case 'Podcasts':return ['Criador','Produtora']
 default:return ['Autoria','Produção']
 }
}
function applyLabels32(format,author,publisher){
 const [a,p]=labels32(format)
 author.parentElement.firstElementChild.setText(a)
 if(publisher)publisher.parentElement.firstElementChild.setText(p)
}
// 3.4.3: native checkbox, fixed geometry independent of generic input styles.
function check343(host,opts={}){
 const input=host.createEl('input',{...opts,type:'checkbox'})
 input.addClass('ph-checkbox343')
 const size='var(--ph-checkSize343,16px)'
 for(const key of ['width','min-width','max-width','height','min-height','max-height','inline-size','min-inline-size','max-inline-size','block-size','min-block-size','max-block-size'])input.style.setProperty(key,size,'important')
 for(const [key,val] of Object.entries({'box-sizing':'border-box',display:'inline-block',flex:'0 0 '+size,margin:'0',padding:'0','align-self':'center','justify-self':'start','vertical-align':'middle',float:'none'}))input.style.setProperty(key,val,'important')
 return input
}
// Electron may open a light native popup even when Obsidian uses a dark theme.
// The popup must never inherit the muted text or accent of the closed field.
const visualCSS520=`
.ph-home .seasons17 .seasonCard230 button.pd-control.seasonRate230:not(.unrated230){width:116px!important}
.ph-home .seasonRate230 .mean530{font:500 11px/1 var(--font-interface,system-ui);color:#e1b767;margin-right:4px;font-variant-numeric:tabular-nums}
.ph-home.ph-home .seasons17 .ep17.dated322{grid-template-columns:54px minmax(0,1fr) 46px 76px 32px!important;gap:6px}
.ph-home.ph-home .seasons17 .ep17.dated322>.episodeDate322{grid-column:4}
.ph-home.ph-home .seasons17 .ep17.dated322:not(.scored530)>.episodeTitle322{grid-column:2/4}
.ph-home.ph-home .seasons17 .ep17.scored530:not(.dated322){grid-template-columns:54px minmax(0,1fr) 46px 32px!important;gap:6px}
.ph-home.ph-home .seasons17 .ep17.scored530.seen>button.scoreEpisode530.pd-control{width:46px!important;max-width:46px!important;min-width:0!important;padding:0!important;font:500 12px/1 var(--font-interface,system-ui)!important;color:#e1b767!important;background:none!important;border:0!important;white-space:nowrap!important;font-variant-numeric:tabular-nums}
.theme-light .ph-home.ph-home .seasons17 .ep17.scored530.seen>button.scoreEpisode530.pd-control{color:#815500!important}
.ph-home .ep17.scored530 button.scoreEpisode530:is(:hover,:focus-visible){outline:1px solid currentColor!important}
@container season322 (max-width:450px){
 .ph-home.ph-home .seasons17 .ep17.scored530:not(.dated322){grid-template-columns:42px minmax(0,1fr) 46px 32px!important;gap:2px 4px}
 .ph-home.ph-home .seasons17 .ep17.dated322{grid-template-columns:42px 46px minmax(0,1fr) 32px!important;gap:0 4px}
 .ph-home.ph-home .seasons17 .ep17.dated322>.episodeNumber322{grid-area:1/1/3/2}
 .ph-home.ph-home .seasons17 .ep17.dated322>.episodeTitle322{grid-area:1/2/2/4}
 .ph-home.ph-home .seasons17 .ep17.dated322>.episodeDate322{grid-area:2/3/3/4;text-align:left;min-height:32px;display:flex;align-items:center}
 .ph-home.ph-home .seasons17 .ep17.dated322>button.scoreEpisode530{grid-area:2/2/3/3}
 .ph-home.ph-home .seasons17 .ep17.dated322>button:last-child{grid-area:1/4/3/5}
}

.ph-home .workBar520,.ph-home.workBar520{display:flex!important;align-items:center;gap:5px;min-width:0;flex:1 1 auto}
.workBar520>.workDivider521{flex:1 1 0;min-width:0;height:1px;margin-inline:5px;background:var(--background-modifier-border)}
.ph-home .ph-hero.workHero520{align-items:start;row-gap:14px;margin-block:14px 18px}
.ph-home .workHero520>div{min-width:0}
.ph-home .workHero520 .p7-summary{font-size:13px;line-height:1.62;overflow-wrap:anywhere;margin:10px 0 6px;text-wrap:pretty}
.ph-home .workHero520 .p7-summary p{margin:0 0 .55em}
.ph-home .workHero520 .ph-stats157{margin-block:8px;row-gap:6px!important;border-block:1px solid var(--background-modifier-border)}
.ph-home .workHero520 .p7-fields .p7-field{padding-block:3px!important;border-radius:5px}
.ph-home .workHero520 .p7-fields button.p7-field:is(:hover,:focus-visible){background:color-mix(in srgb,var(--ph-ink,#71bba8) 8%,transparent)!important}
.ph-home .ph-section.section520{--section-side520:26px;margin-block:21px 9px;min-height:28px}
.ph-home .ph-section.section520::after{margin-inline-end:calc(var(--section-side520) + 10px)!important}
.ph-home .ph-section.section520>button.pd-control.ph-action{
 grid-area:1/3;justify-self:end;align-self:center;z-index:1;position:relative;display:grid!important;place-items:center!important;
 width:var(--section-side520)!important;min-width:var(--section-side520)!important;max-width:var(--section-side520)!important;
 height:var(--section-side520)!important;min-height:var(--section-side520)!important;max-height:var(--section-side520)!important;
 margin:0!important;padding:0!important;box-sizing:border-box;line-height:0!important;box-shadow:none!important;
 color:var(--ph-ink,var(--text-muted))!important;border:1px solid currentColor!important;border-radius:5px!important;background:var(--background-primary)!important
}
.ph-home .ph-section.section520>button.ph-action>.ph-icon{
 display:grid!important;place-items:center!important;line-height:0!important;margin:0!important;padding:0!important;pointer-events:none
}
.ph-home .ph-section.section520>button.ph-action>.ph-icon>svg{display:block!important;margin:0!important;width:15px!important;height:15px!important}
.ph-home .section520+.reader17{margin:0;padding:12px 16px;border-radius:7px;background:linear-gradient(105deg,#dfb6630c,transparent)}
.ph-home .section520+.reader17 .by17{display:flex;gap:8px;align-items:center;padding-bottom:8px;font-size:12px;color:var(--text-muted);border-color:var(--background-modifier-border)}
.ph-home .section520+.reader17 .by17:has(.reviewTitle1042){flex-wrap:wrap}
.ph-home .section520+.reader17 .by17>.reviewTitle1042{font-size:14px;font-weight:600;min-width:0;overflow-wrap:anywhere;color:#dfb663!important}
.ph-home .section520+.reader17 .by17[hidden]{display:none!important}
.ph-home .section520+.reader17 .ph-prose{font-size:14px;line-height:1.68;margin:8px 0 0}
.ph-home .section520+.reader17 .ph-prose>:first-child{margin-top:0}
.ph-home :is(.workHistory520,.workNotes520){display:grid;grid-template-columns:minmax(0,1fr);gap:7px;min-width:0}
.ph-home :is(.workHistory520,.workNotes520)>.ph-event{margin:0!important;min-width:0;overflow-wrap:anywhere;border:1px solid var(--background-modifier-border);border-radius:7px;padding:8px 10px}
.ph-home .workNotes520 .ph-note-card{background:linear-gradient(110deg,color-mix(in srgb,var(--ph-ink) 6%,transparent),transparent 80%)}
.ph-home :is(.workHistory520,.workNotes520) .ph-comment{line-height:1.55;font-size:13px}
.ph-home :is(.workHistory520,.workNotes520) .ph-comment>p{margin:5px 0 0}
.ph-home .workHistory520>.p7-by{text-align:center;margin:0 auto;font-size:12px;color:var(--text-muted)}
.ph-home .workBar520,.ph-home.workBar520.p7-docked{container-type:inline-size;flex-wrap:nowrap!important;gap:5px!important}
.ph-home .workBar520 button.pd-control.ph-action,.ph-home.workBar520 button.pd-control.ph-action{
 --hit521:28px;display:inline-flex!important;align-items:center!important;justify-content:center!important;
 height:var(--hit521)!important;min-height:var(--hit521)!important;max-height:none!important;
 width:auto!important;max-width:none!important;min-width:var(--hit521)!important;flex:0 0 auto!important;
 gap:5px!important;aspect-ratio:auto!important;border-radius:5px!important;margin:0!important
}
.ph-home .workBar520 button.workShortcut521.pd-control,.ph-home.workBar520 button.workShortcut521.pd-control{
 color:var(--ph-ink)!important;-webkit-text-fill-color:currentColor!important;border:1px solid var(--background-modifier-border)!important;
 background:transparent!important;box-shadow:none!important;font-size:11.5px!important;font-weight:400!important
}
.workBar520 button.workShortcut521 .ph-icon{display:inline-flex;align-items:center;justify-content:center}
.workBar520 button.workShortcut521 .shortcutName521{display:none}
.ph-home .workBar520 button.workShortcut521.pd-control:is(:hover,:focus-visible,:active),.ph-home.workBar520 button.workShortcut521.pd-control:is(:hover,:focus-visible,:active){
 border-color:currentColor!important;background:color-mix(in srgb,currentColor 9%,transparent)!important
}
@container(min-width:500px){
 .ph-home .workBar520 button.workShortcut521.pd-control,.ph-home.workBar520 button.workShortcut521.pd-control{padding:0 9px!important}
 .workBar520 button.workShortcut521 .shortcutName521{display:inline!important}
}
@media(pointer:coarse){.ph-home .workBar520:not(.p7-docked) button.pd-control.ph-action{--hit521:36px}}
@container(max-width:338px){
 .ph-home .workBar520:not(.p7-docked) button.pd-control.ph-action{--hit521:clamp(24px,calc(12.5cqw - 7px),28px)}
 .ph-home.workBar520.p7-docked button.pd-control.ph-action{--hit521:clamp(24px,calc(12.5cqw - 7px),28px)}
 @media(pointer:coarse){.ph-home .workBar520:not(.p7-docked) button.pd-control.ph-action{--hit521:clamp(24px,calc(12.5cqw - 7px),36px)}}
}
.modal.tagQuick965{width:min(410px,calc(100vw - 24px))!important;max-height:calc(100dvh - 24px);overflow-y:auto}
.modal .tagPanel811 .tagCreate965[hidden]{display:none!important}
.modal .tagPanel811 .tagCreate965 button.pd-control{display:inline-flex!important;align-items:center;gap:6px;max-width:100%;min-height:29px!important;padding:4px 10px!important;font-size:12px!important;white-space:normal;color:#71bba8!important;border-color:#71bba860!important}
.modal .tagPanel811 .tagCreate965 button svg{width:14px;height:14px;flex:none}
.modal.tagWindow814{width:min(720px,95vw)!important;max-height:calc(100dvh - 24px)!important;overflow-y:auto;overscroll-behavior:contain}
.modal.tagWindow814 .modal-title{display:flex;align-items:baseline;gap:9px;padding-inline-end:32px;min-width:0}
.modal.tagWindow814 .modal-title small{color:var(--text-muted);font-size:12px;font-weight:400;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.modal.tagWindow814 .actions510{margin:0}
.modal.tagWindow814 .actions510 .tagPanel811{margin-top:4px;max-height:min(60dvh,540px)}
.modal.tagWindow814 .actions510 .tagPanel811.many811{height:min(60dvh,540px)}
.modal.modal.tagWindow814 .actions510 .tagPanel811 [hidden]{display:none!important}
.modal.tagWindow814 .actions810 button:disabled{opacity:.45}
.modal .actions510 .switch520.hasTags811{grid-template-columns:repeat(3,minmax(0,1fr))}
.modal .actions510 .switch520.hasTags811.newEntry811{grid-template-columns:repeat(2,minmax(0,1fr))}
.modal .actions510 .tagPanel811,.modal .actions510 .tagFind811,.modal .actions510 .tagScopes811{display:flex;min-height:0;gap:9px;align-items:stretch}
.modal .actions510 .tagPanel811{margin-top:14px;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;padding:1px 3px 2px}
.modal .actions510 .tagPanel811.many811{height:min(72dvh,710px)}
.modal .tagPanel811>*{flex:none}
.modal .tagPanel811 small{font-size:12px;color:var(--text-muted)}
.modal .tagPanel811 .tagScopes811{align-items:end;flex-wrap:wrap}
.modal .tagPanel811 .tagScopes811>label{flex:1 1 170px}
.modal .tagPanel811 .tagUnits811{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;flex:2 1 290px}
.modal .tagPanel811 .tagFind811{gap:6px}
.modal .tagPanel811 .tagFind811>input{flex:1 1 130px;min-width:0;align-self:center}
.modal.modal .actions510 .tagPanel811 .tagFind811>button.pd-control{width:auto!important;flex:0 1 auto}
.modal .actions510 .tagPanel811 .picked811{display:flex;flex-wrap:wrap;gap:5px;align-items:center;overflow-y:auto;max-height:16dvh;padding:1px}
.modal .actions510 .tagPanel811 .choices811{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,158px),1fr));gap:6px;align-content:start;overflow-y:auto;overscroll-behavior:contain;padding:1px 1px 4px;min-height:76px;flex:auto}
.modal.modal .actions510 .tagPanel811 .choices811 button.pd-control{color:var(--text-normal)!important;font-size:13px!important;line-height:1.35!important;border-radius:6px!important;padding:7px 9px!important;text-wrap:balance}
.modal.modal .actions510 .tagPanel811 .picked811 button.pd-control,.modal .actions510 .tagPanel811 .picked811>span{display:inline-flex!important;align-items:center;max-width:100%!important;min-width:0!important;width:auto!important;height:auto!important;min-height:26px!important;line-height:1.25!important;white-space:normal!important;gap:5px!important;box-sizing:border-box!important;padding:3px 8px!important;font-size:11.5px!important;font-weight:500!important;border-radius:14px!important;border:1px solid color-mix(in srgb,var(--mint,#71bba8) 43%,transparent)!important;color:var(--mint,#71bba8)!important;background:color-mix(in srgb,var(--mint,#71bba8) 7%,transparent)!important;overflow-wrap:anywhere}
.modal.modal .actions510 .tagPanel811 .picked811 .remove811 svg{width:11px!important;height:11px!important}
.modal .tagPanel811 .remove811{display:inline-flex;align-items:center;flex-shrink:0}
.modal.modal .actions510 .tagPanel811 button.pd-control:is(:hover,:focus-visible,:active){color:var(--text-accent,#b58af9)!important;border-color:currentColor!important;background:color-mix(in srgb,currentColor 8%,transparent)!important}
.modal.modal .ph-form .actions510[hidden],.modal.modal .ph-form .actions510 [hidden]{display:none!important}
@container(max-width:480px){
 .modal .tagPanel811 .tagFind811>input::placeholder{font-size:13px}
 .modal .actions510 .switch520.hasTags811:not(.newEntry811){grid-template-columns:1fr 1fr 1.55fr}
 .modal .actions510 .switch520.hasTags811 .glyph520{display:none}
 .modal .actions510 .tagPanel811 .choices811{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container(max-width:295px){.modal .actions510 .tagPanel811 .choices811{grid-template-columns:minmax(0,1fr)}}

.modal .ph-form .ph-fields.closed520{display:none!important}
.modal .actions510{flex:0 0 auto;display:flex;flex-direction:column;min-height:0;margin-bottom:14px;min-width:0;container-type:inline-size}
.modal .actions510.open520{flex-shrink:1}
.modal .switch520{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:5px}
.modal .actionList510[hidden],.modal .restore520:empty{display:none!important}
.modal .actionList510:not([hidden]){overflow:auto;overscroll-behavior:contain;min-height:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:2px 18px;margin:12px 0 0}
.modal .actionList510 small{grid-column:1/-1;text-align:center;color:var(--text-muted);font-size:12px;margin:4px 0}
.modal .quick260{display:grid!important;gap:6px!important;container-type:inline-size;min-width:0}
.modal .quick260>:is(.transfer520,.manage520,.restore520){display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr))}
.modal .quick260>.manage520{grid-template-columns:1fr 1fr 1.45fr}
.modal .quick260>.restore520{margin-top:4px;padding-top:7px;border-top:1px solid var(--background-modifier-border);display:flex;justify-content:center;flex-wrap:wrap}
.modal :is(.actions510,.quick260,.artTools520) .glyph520{display:inline-flex;flex:none;align-items:center;color:var(--glyph520,currentColor)}
.modal :is(.actions510,.quick260,.artTools520) svg{width:14px!important;height:14px!important;stroke-width:1.7}
.modal.modal :is(.actions510,.quick260) button.pd-control{
 display:flex!important;align-items:center!important;justify-content:center;gap:7px!important;margin:0!important;min-width:0!important;max-width:100%!important;width:100%!important;
 height:auto!important;min-height:31px!important;max-height:none!important;white-space:normal!important;overflow-wrap:anywhere;
 border:1px solid var(--background-modifier-border)!important;border-radius:5px!important;box-shadow:none!important;
 font:400 12px/1.35 var(--font-interface,system-ui)!important;padding:6px 8px!important;
 color:var(--text-muted)!important;-webkit-text-fill-color:currentColor!important;background:transparent!important
}
.modal.modal .actions510 .actionList510 button.pd-control{--glyph520:#71bba8;justify-content:start!important;text-align:left!important;border-width:0 0 1px!important;border-radius:0!important;min-height:39px!important;color:var(--text-normal)!important}
.modal .actionList510 button::after{content:'›';margin-inline-start:auto;color:var(--text-faint);font-size:16px}
.modal.modal .quick260 .transfer520 button.pd-control{--glyph520:var(--text-accent);color:var(--text-normal)!important}
.modal.modal .quick260 .restore520 button.pd-control{width:auto!important;border-color:transparent!important;font-size:11.5px!important}
.modal.modal .quick260 .restore520 button.recover520{color:var(--text-accent)!important}
.modal.modal :is(.actions510,.quick260) button.pd-control:is([aria-pressed=true],:hover,:focus-visible){--glyph520:currentColor;color:var(--mint,#71bba8)!important;border-color:currentColor!important;background:color-mix(in srgb,currentColor 7%,transparent)!important}
.theme-light .modal :is(.actions510,.quick260){--mint:#196353}
@container(max-width:485px){
 .modal .quick260>.manage520{grid-template-columns:minmax(0,1fr)}
 .modal.modal .quick260 .manage520 button.pd-control{justify-content:start!important;border-width:0 0 1px!important;border-radius:0!important}
}
@container(max-width:276px){.modal .quick260>.transfer520,.modal .switch520{grid-template-columns:minmax(0,1fr)}}
.modal .v-cover .v-actions.artTools520{display:flex!important;flex-wrap:wrap!important;align-items:center;gap:4px!important;justify-content:start!important;margin-top:6px}
.modal.modal .v-cover .v-actions.artTools520 button.pd-control{flex:0 0 29px!important;min-width:0!important;width:29px!important;max-width:29px!important;min-height:29px!important;height:29px!important;padding:0!important;border-radius:5px!important;display:inline-flex!important;align-items:center;justify-content:center;box-shadow:none!important;border:1px solid var(--background-modifier-border)!important;background:transparent!important;color:var(--text-muted)!important}
.modal.modal .v-cover .v-actions.artTools520 button.pd-control:is(:hover,:focus-visible,.v-web){color:var(--text-accent)!important}
.modal .v-cover .artTools520 button>span:not(.ph-icon){display:none!important}
.modal.rating520{width:min(360px,94vw)!important}
.modal.editScore520{width:min(456px,94vw)!important}
.modal.rating520 .scoreTitle520{text-align:center;font-size:14px;font-weight:500;color:var(--text-normal);overflow-wrap:anywhere;margin:4px 0 8px}
.modal.rating520 .score520{justify-content:center!important;margin:0 auto 14px!important;--size520:34px}
.modal .ratingEdit451 .ratingPanels451{margin-top:3px;display:grid;gap:0}
.modal .ratingEdit451 .ratingPanel451{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;min-width:0;padding:8px 0;border-top:1px solid var(--background-modifier-border)}
.modal .ratingEdit451 .ratingPanel451 small{color:var(--text-muted);font-size:12px}
.modal .ratingEdit451 .ratingNew451 small{color:var(--text-normal);font-weight:500}
.modal .ratingEdit451 .ratingFooter451{margin-top:0}
.modal.modal .ph-stars.score520{display:flex!important;align-items:center!important;gap:2px!important;min-width:0!important;max-width:100%!important;flex-wrap:nowrap!important;background:none!important;padding:0!important;min-height:32px}
.modal.modal .ph-stars.score520>button:not(.pd-control){flex:0 1 var(--size520,27px)!important;min-width:0!important;width:var(--size520,27px)!important;max-width:var(--size520,27px)!important;height:var(--size520,30px)!important;padding:0!important;margin:0!important;box-shadow:none!important;border:none!important}
.modal.modal .ph-stars.score520>button:not(.pd-control):is(:focus-visible,:hover){filter:brightness(1.4)}
.modal.modal .ph-stars.score520>button.pd-control{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto!important;min-width:50px!important;width:auto!important;max-width:none!important;min-height:28px!important;height:28px!important;margin:0 0 0 4px!important;padding:0 3px!important;background:transparent!important;border:0!important;box-shadow:none!important;color:var(--text-normal)!important;font-size:12px!important;font-variant-numeric:tabular-nums;white-space:nowrap!important}
.modal.modal .ph-stars.score520>button.pd-control:disabled{color:var(--text-muted)!important;opacity:1!important;cursor:default!important}
.modal.modal .ph-stars.score520>button.pd-control:enabled:is(:focus-visible,:hover){color:var(--text-error)!important}
@media(pointer:coarse){
 .modal.modal :is(.actions510,.quick260) button.pd-control{min-height:38px!important}
 .modal.modal .v-cover .v-actions.artTools520 button.pd-control{flex-basis:35px!important;width:35px!important;max-width:35px!important;min-height:35px!important}
 .modal.modal .ph-stars.score520{--size520:33px}
 /* Amplia o alvo de toque sem aumentar o quadrado visível. */
 .ph-home .ph-section.section520>button.pd-control.ph-action{overflow:visible!important}
 .ph-home .ph-section.section520>button.pd-control.ph-action::after{content:"";position:absolute;inset:-5px}
}
@media(max-width:400px){.modal .ratingEdit451 .ratingPanel451{flex-direction:column;align-items:flex-start}.modal .ratingEdit451 .ratingPanel451 .score520{align-self:center}}
.modal .seasonPick520{display:grid;grid-column:1/-1;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:12px}
.modal .seasonPick520 select{max-width:100%}
.modal.seasonsScore520{width:min(490px,94vw)!important}
.modal .seasonScore520+.seasonScore520{padding-top:8px;border-top:1px solid var(--background-modifier-border)}
.modal .ph-rating>div>span:first-child{min-height:18px;display:flex;align-items:center}
.ph-home .workNotes520>.ph-event.ph-note-card{padding-inline-end:38px}
.ph-home .workHistory520>.ph-event>.pd-control{margin:4px 4px 0 0!important;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.ph-home :is(.workHistory520,.workNotes520) .ph-comment .read654{cursor:pointer;white-space:nowrap;color:var(--text-accent);font-size:12px}
.ph-home :is(.workHistory520,.workNotes520) .read654:is(:hover,:focus-visible){text-decoration:underline}
.modal .ph-form .actions510 .switch520 button.pd-control[aria-pressed=true]{color:var(--mint,#71bba8)!important;border-color:currentColor!important}
.modal .v-cover .v-actions.artTools520 button.pd-control{max-height:none!important}
.modal .actions510 .glyph520,.modal .quick260 .glyph520{order:-1}
@media(max-width:520px){.modal .quick260>.manage520{grid-template-columns:minmax(0,1fr)}}
.ph-home .ph-hero.workHero520>.p11-jacket{align-self:start}
.ph-home .ph-hero.workHero520 .p7-caption{margin-bottom:4px}
.ph-home .ph-hero.workHero520 .p7-by{line-height:1.55;overflow-wrap:anywhere}
.ph-home .ph-hero.workHero520 .ph-stats157{border-color:color-mix(in srgb,var(--workTint520) 13%,var(--background-modifier-border));background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--workTint520) 4%,transparent),transparent)}
.ph-home .ph-hero.workHero520 .series622 button.pd-control{border:1px solid var(--background-modifier-border)!important;border-radius:6px!important;padding:4px 10px!important}
.ph-home .ph-hero.workHero520 .series622 button.pd-control:is(:hover,:focus-visible){border-color:var(--mint,#71bba8)!important}
@container(max-width:480px){
 .ph-home .ph-hero.workHero520{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
 .ph-home .ph-hero.workHero520>.p11-jacket{width:min(40%,150px);margin-inline:auto}
 .ph-home .ph-hero.workHero520>.p11-jacket .ph-art{width:100%;margin:0;float:none}
 .ph-home .ph-hero.workHero520 .ph-stats157.p7-fields:has(>:nth-child(4)){display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 .ph-home .ph-hero.workHero520 .ph-stats157.p7-fields>:nth-child(5):last-child{grid-column:1/-1}
}
`
const selectScope510=':is(.ph-home,.ph-form,.ph-form-modal,.ph-util618,.ph-bar,.ph-tiles,.ph-fields,.seasonEditor323,.picker22) select'
const selectCSS510=[
 selectScope510+'{--pd-popup-bg:#202124;--pd-popup-fg:#f1f1f3;--pd-popup-muted:#b6b7bc;--pd-popup-active:#503a73;--pd-popup-selected:#ffffff;color-scheme:dark!important}',
 '.theme-light '+selectScope510+'{--pd-popup-bg:#ffffff;--pd-popup-fg:#202124;--pd-popup-muted:#595b62;--pd-popup-active:#e3d8f8;--pd-popup-selected:#21162f;color-scheme:light!important}',
 selectScope510+' :is(option,optgroup){color:var(--pd-popup-fg)!important;-webkit-text-fill-color:currentColor!important;background-color:var(--pd-popup-bg)!important;text-shadow:none!important;opacity:1!important}',
 selectScope510+' option:checked{color:var(--pd-popup-selected)!important;background-color:var(--pd-popup-active)!important}',
 selectScope510+' :is(option,optgroup):disabled{color:var(--pd-popup-muted)!important;background-color:var(--pd-popup-bg)!important}',
 selectScope510+' option:enabled:is(:hover,:focus){color:HighlightText!important;background-color:Highlight!important}',
 '@media(forced-colors:active){'+selectScope510+'{color-scheme:light dark!important;--pd-popup-bg:Canvas;--pd-popup-fg:CanvasText;--pd-popup-muted:GrayText;--pd-popup-active:Highlight;--pd-popup-selected:HighlightText;forced-color-adjust:auto!important}}'
].join('\n')
const checkboxCSS343=`
/* Native selection controls · keep the geometry, interaction and state separate. */
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]{
 --ph-checkSize343:16px;--ph-checkInk343:#71bba8;
 appearance:none!important;-webkit-appearance:none!important;
 border:1px solid var(--background-modifier-border-hover,#545555)!important;
 border-radius:4px!important;background:var(--background-primary,#111)!important;
 box-shadow:none!important;transform:none!important;opacity:1!important;cursor:pointer;outline-offset:2px!important;
}
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]::before,
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]::after{content:none!important;display:none!important}
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]:checked{
 border-color:var(--ph-checkInk343)!important;background:var(--ph-checkInk343) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.1l3 3 6-6.2' fill='none' stroke='%23101817' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% 100% no-repeat!important
}
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]:indeterminate{
 border-color:var(--ph-checkInk343)!important;background:var(--ph-checkInk343) linear-gradient(#101817,#101817) center/7px 2px no-repeat!important
}
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]:not(:disabled):is(:hover,:focus-visible){border-color:var(--ph-checkInk343)!important}
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]:focus-visible{outline:2px solid var(--ph-checkInk343)!important}
body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]:disabled{opacity:.45!important;cursor:not-allowed!important}
body label:has(>input.ph-checkbox343:not(:disabled)){cursor:pointer}
body label.ph-inlineCheck343.ph-inlineCheck343{
 display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:7px!important;
 grid-template-rows:none!important;width:auto!important;min-width:0!important;max-width:100%!important;
 margin:0!important;padding:0!important;line-height:1.35!important;color:var(--text-muted);font-size:12px!important
}
body label.ph-inlineCheck343.ph-inlineCheck343>span{min-width:0;line-height:1.35!important;overflow-wrap:anywhere;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}
body .ph-identifierRow343.ph-identifierRow343{display:grid;grid-template-columns:minmax(0,1fr) max-content!important;gap:8px!important;align-items:end;min-width:0}
body label.ph-inlineCheck343.ph-inlineCheck343:has(>input.ph-checkbox343:checked){color:var(--text-normal)}
body label.ph-inlineCheck343.ph-inlineCheck343:has(>input.ph-checkbox343:disabled){cursor:default}
body label.ph-isbnCheck343.ph-isbnCheck343{
 align-self:end!important;min-height:34px!important;justify-self:end!important;white-space:nowrap!important;padding-inline:3px!important;max-width:none!important
}
body label.ph-isbnCheck343.ph-isbnCheck343>span{white-space:nowrap!important;overflow-wrap:normal!important;flex:none!important;max-width:none!important}
@media(pointer:coarse){
 body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]{--ph-checkSize343:18px}
 body label.ph-inlineCheck343.ph-inlineCheck343{min-height:30px!important}
}
@media(forced-colors:active){
 body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox],body input.ph-checkbox343.ph-checkbox343.ph-checkbox343[type=checkbox]:is(:checked,:indeterminate){appearance:auto!important;-webkit-appearance:auto!important;forced-color-adjust:auto!important;background:revert!important;border:revert!important}
}
`
function captionField1031(field){
 const caption=field.parentElement.firstElementChild
 if(!caption.id)caption.id='ph-caption1031-'+(++labelId657)
 field.setAttribute('aria-labelledby',caption.id)
 return field
}
function formField(row,name,initial='',options=null,kind='text'){
 const wrap=row.createEl('label'),label=wrap.createEl('span',{text:present(name)});
 const el=wrap.createEl(options?'select':kind==='textarea'?'textarea':'input');
 if(options===media){initial=format124(initial);
 formatOptions14(el,media,true);
 if(initial&&!media.includes(initial))el.createEl('option',{value:initial,text:present(initial)})
 }else if(options)for(const opt of options){const [v,t]=Array.isArray(opt)?opt:[opt,present(opt)];el.createEl('option',{text:t,value:v})}
 else if(kind!=='textarea')el.type=kind;
 el.value=String(initial??'');
 if(kind==='time')el.required=true;
 if(kind==='textarea')el.wrap='soft';
 return el
}
function manual1517(core,k,parent,other,creator173,partner240=false){
 const entry=new Entry(core,k,null,parent)
 if(creator173)entry.seed1516={creator:creator173}
 if(k==='obra'&&parent){
  const group=core.meta(parent)||{}
  const vs=volumes177(core.rows(),parent),first=vs[0]?.m||{},plan=inventory(group,vs)
  const format=group.format||first.format||'Livro',order=plan.blank[0]||(!group.total&&plan.end<10000?plan.end+1:'')
  const isAnime=animeGroup215(group,vs)
  entry.seed1516={format,volume:String(order),creator:creator173||group.creator||'',publisher:group.publisher||'',
   ...(format==='Jogo'?{platform:first.platform||'Outra'}:{}),
   ...(isAnime&&screen21(format)?{anime174:true,animeAuto21:true}:{})}
 }
 if(partner240)entry.seed1516={...entry.seed1516,partner240:true}
 entry.other1517=other
 entry.open()
}
const media620={'Literatura':['book-open','#b58af9'],'Mangás':['book-open-text','#ef80ad'],'Quadrinhos':['panels-top-left','#e36bce'],'Cinema':['film','#83a7d4'],'Séries':['tv','#71bba8'],'Anime':['clapperboard','#65c9e6'],'Jogos':['gamepad-2','#a4c47a'],'Música':['music','#e1b767'],'Podcasts':['headphones','#df9476'],'Vídeos':['play','#ee666b']};
// Mídia visual independente da categoria histórica armazenada nas fichas.
function mediaCategory213(m={}){
 if(m.format==='Mangá')return 'Mangás'
 if(animeScreen203(m))return 'Anime'
 if(m.format)return categoryOf(m.format)
 return Object.hasOwn(media620,m.category)?m.category:undefined
}
function mediaTone213(m){
 return media620[mediaCategory213(m)]
}
function collectionMedia213(m,vs=[]){
 const ordered=orderCover281(vs)
 if(!m.format)return ordered.length?mediaCategory213(ordered[0].m):mediaCategory213(m)
 const key=mediaCategory213(m)
 if(['Cinema','Séries'].includes(key)&&m.anime174!==false&&ordered.length&&ordered.every(x=>animeScreen203(x.m)))return 'Anime'
 return key
}
// Selecione a mídia depois de resolver a sequência da coleção inteira.
const oracleTypes206={
 Livros:media620.Literatura,Quadrinhos:media620.Quadrinhos,Mangás:media620['Mangás'],Anime:media620.Anime,
 Séries:media620.Séries,Filmes:media620.Cinema,Jogos:media620.Jogos,Outros:['shapes','#b4a7c9'],
 Música:media620.Música,Podcasts:media620.Podcasts,Vídeos:media620.Vídeos
}
const oracleAll206=['layout-grid','#999999']
function oracleType206(m){
 const category=mediaCategory213(m)
 if(category==='Anime')return 'Anime'
 if(category==='Literatura')return 'Livros'
 if(category==='Cinema')return 'Filmes'
 return Object.hasOwn(oracleTypes206,category)?category:'Outros'
}
function oracleSelection206(saved){
 return Array.isArray(saved)?[...new Set(saved.filter(k=>typeof k==='string'&&Object.hasOwn(oracleTypes206,k)))]:[]
}
function oracleBag206(works,focus,chosen,today=date(),collectionMeta,bands,taste,themes){
 const available=oracle201(works,today,collectionMeta).filter(w=>w.f.path!==focus&&(!chosen.length||chosen.includes(oracleType206(w.m)))&&matchThemes30(w.m,'',themes)&&matches582(w,bands,taste))
 const pending=available.filter(w=>w.m.status===states[2])
 return pending.length?pending:available
}
function oracleMark206(chosen){
 if(!chosen.length)return oracleAll206
 if(chosen.length===1)return oracleTypes206[chosen[0]]
 const colors=chosen.map(name=>oracleTypes206[name][1])
 return ['layers',colors[0],colors]
}
function oracleLayers209(button,colors){
 const host=button.createEl('span',{cls:'ph-icon'})
 const make=(parent,tag,attrs={})=>{
  const el=host.ownerDocument.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value))
  parent.appendChild(el)
  return el
 }
 const svg=make(host,'svg',{viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false',fill:'none'})
 const id='ph-oracle-mix-'+(++labelId657)
 const gradient=make(make(svg,'defs'),'linearGradient',{id,gradientUnits:'userSpaceOnUse',x1:3,x2:21,y1:12,y2:12})
 // As cores seguem a paleta de mídia.
 const same=colors.every(color=>color===colors[0])
 colors.forEach((color,i)=>make(gradient,'stop',{offset:i/(colors.length-1),'stop-color':color,'stop-opacity':same&&i===0 ? .64 : 1}))
 const layers=make(svg,'path',{d:'M12 2 22 7 12 12 2 7Z M2 12 12 17 22 12 M2 17 12 22 22 17','stroke-width':1.9,'stroke-linejoin':'round','stroke-linecap':'round'})
 layers.style.setProperty('stroke','url(#'+id+') currentColor','important')
}
function oracleDialog206(core,works,focus,commit,collectionMeta,queue291,taste){
 const d=new Modal(core.app),c=d.contentEl
 utility618(d)
 d.modalEl.addClass('oracleModal206');c.addClass('oracleBody206')
 if(queue291?.kind==='buy')d.modalEl.addClass('buyModal931')
 d.titleEl.setText(queue291?'Filtros · '+homeLabels291[queue291.kind]:'Filtros do Oráculo')
 const selected=new Set(oracleSelection206(queue291?queue291.media:core.settings.oracleMedia206))
 const kind=queue291?.kind
 let showVolumes964=queue291?.showVolumes964===true
 const bands=new Set(bands582(queue291?queue291.bands:core.settings.oracleBands582,kind))
 const present=new Set(works.filter(x=>!x.m.phExample161).map(x=>oracleType206(x.m)))
 const options=Object.keys(oracleTypes206).filter(k=>present.has(k)||selected.has(k))
 c.createEl('style',{text:`
 .modal.oracleModal206{width:min(424px,calc(100vw - 24px))!important;max-height:calc(100dvh - 28px);overflow-y:auto}
 .modal.oracleModal206.buyModal931{width:min(484px,calc(100vw - 24px))!important}
 .oracleBody206{container-type:inline-size}
 .oracleBody206 button{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
 .oracleBody206 .oracleOptions206{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-block:12px}
 .oracleBody206.ph-util618 .oracleOptions206 button.pd-control{display:grid!important;grid-template-columns:18px minmax(0,1fr) auto;gap:7px;text-align:left;min-height:42px!important;padding:8px 10px!important;width:100%;font-size:13px!important}
 .oracleOptions206:not(.paired206) button:first-child{grid-column:1/-1}
 .oracleBody206 .oracleOptions206.paired206 button.pd-control>span:nth-child(2){min-width:0;white-space:normal!important;overflow-wrap:normal;line-height:1.2}
 .oracleOptions206 button svg{width:16px;height:16px;display:block;color:var(--tone618);stroke-width:1.65}
 .oracleOptions206 button[aria-pressed=true] span{color:var(--tone618)}
 .oracleOptions206 button .mark206{visibility:hidden}
 .oracleOptions206 button[aria-pressed=true] .mark206{visibility:visible}
 .oracleBody206 .sequenceRow962{margin:2px 0 13px!important}
 .oracleBody206 .sequenceRow962 .sequenceFilter962.pd-control{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;width:auto!important;padding:3px 10px!important;min-height:28px!important;font-size:11px!important;--tone618:#71bba8}
 .oracleBody206 .sequenceFilter962 svg{width:13px;height:13px}
 .oracleBody206 .oracleFoot206{display:flex;align-items:center;justify-content:space-between;gap:10px}
 .oracleBody206 .oracleFoot206 button.pd-control{--tone618:#71bba8;min-height:36px!important;min-width:85px!important}
 .oracleBody206 .oracleHint206,.oracleBody206 .oracleFoot206 small{color:var(--text-muted);font-size:12px}
 .oracleBody206 .bands582{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:10px 0 15px}
 .oracleBody206 .bands582.buyBands931{grid-template-columns:repeat(5,auto)}
 .oracleBody206 .bands582 button.pd-control{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;min-width:0!important;width:100%;box-sizing:border-box;padding:5px 9px!important;min-height:35px!important;white-space:nowrap!important}
 .oracleBody206 .bands582 button.pd-control[aria-pressed=true]{color:var(--tone618)!important;border-color:var(--tone618)!important;background:color-mix(in srgb,var(--tone618) 11%,transparent)!important}
 .oracleBody206 .bands582 button:before{content:'';display:inline-block;background:var(--tone618);width:5px;height:5px;flex:0 0 5px;border-radius:50%;margin:0}
 .oracleBody206 .divider582{display:flex;align-items:center;gap:9px;color:var(--text-muted);font-size:12px}
 .oracleBody206 .divider582:after{content:'';height:1px;flex:1;background:var(--background-modifier-border)}
 .oracleBody206 .divider582 button.pd-control{order:1;padding:2px 9px!important;min-height:26px!important;font-size:11px!important}
 @container(max-width:380px){.oracleBody206 .bands582{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @container(max-width:430px){
  .oracleBody206 .bands582.buyBands931{grid-template-columns:repeat(6,minmax(0,1fr))}
  .oracleBody206 .buyBands931 button{grid-column:span 2}
  .oracleBody206 .buyBands931 button:nth-child(n+4){grid-column:span 3}
 }
 @container(max-width:340px){
  .oracleBody206 .bands582.buyBands931{grid-template-columns:repeat(2,minmax(0,1fr))}
  .oracleBody206 .buyBands931 button:nth-child(n){grid-column:auto}
  .oracleBody206 .buyBands931 button:last-child{grid-column:1/-1}
 }
 @container(max-width:304px){.oracleBody206.ph-util618 .oracleOptions206 button.pd-control{padding-inline:5px!important;gap:3px;font-size:12px!important;grid-template-columns:16px minmax(0,1fr) 15px}}
 @container(max-width:246px){.oracleBody206 .oracleOptions206{grid-template-columns:1fr}}
 `})
 c.createDiv({cls:'divider582',text:'Mídias'})
 const grid=c.createDiv({cls:'oracleOptions206'}),controls=[]
 // A opção geral completa a grade quando o total de opções é par.
 if(options.length%2===1)grid.addClass('paired206')
 if(!d.titleEl.id)d.titleEl.id='ph-oracle208-'+(++labelId657)
 grid.setAttribute('role','group');grid.setAttribute('aria-labelledby',d.titleEl.id)
 for(const name of ['',...options]){
  const [key,tone]=name?oracleTypes206[name]:oracleAll206
  const b=button(grid,'',()=>{
   if(!name)selected.clear()
   else if(selected.has(name))selected.delete(name)
   else selected.add(name)
   paint()
  })
  b.style.setProperty('--tone618',tone)
  setIcon(b.createEl('span'),key)
  b.createEl('span',{text:name||'Todas as Mídias'})
  setIcon(b.createEl('span',{cls:'mark206'}),'check')
  controls.push([name,b])
 }
 const heading=c.createDiv({cls:'divider582',text:'Afinidade'})
 const all=button(heading,'Todas',()=>{bands.clear();paint()})
 const bar=c.createDiv({cls:'bands582'}),chips=[[null,all]]
 bar.setAttribute('role','group');quietField657(bar,'Afinidade')
 if(kind==='buy')bar.addClass('buyBands931')
 for(const [name,,color] of kind==='buy'?allAffinityBands931:affinityBands372){
  const b=button(bar,name,()=>{
   if(bands.has(name))bands.delete(name);else bands.add(name)
   paint()
  })
  b.style.setProperty('--tone618',color);chips.push([name,b])
 }
 const sequenceRow962=queue291?c.createDiv({cls:'divider582 sequenceRow962',text:'Coleções'}):null
 const sequenceButton962=sequenceRow962?button(sequenceRow962,'',()=>{showVolumes964=!showVolumes964;paint()}):null
 if(sequenceButton962){
  sequenceButton962.addClass('sequenceFilter962')
  setIcon(sequenceButton962.createSpan(),'list-ordered')
  sequenceButton962.createSpan({text:'Todos os Volumes'})
 }
 const readPrice=kind==='buy'?curationPriceSettings974(c,core.settings,()=>paint()):null
 const foot=c.createDiv({cls:'oracleFoot206'}),hint=foot.createEl('small')
 hint.setAttribute('role','status')
 const paint=()=>{
  for(const [k,b] of controls){
   const on=k?selected.has(k):!selected.size
   b.classList.toggle('ph-selected',on)
   b.setAttribute('aria-pressed',String(on))
  }
  for(const [name,b] of chips){
   const on=name?bands.has(name):!bands.size
   b.classList.toggle('ph-selected',on);b.setAttribute('aria-pressed',String(on))
  }
  if(queue291){
    sequenceButton962.classList.toggle('ph-selected',showVolumes964)
    sequenceButton962.setAttribute('aria-pressed',String(showVolumes964))
    const draft=readPrice?.()
    apply.disabled=draft===null
    if(draft===null){hint.setText('Informe um preço válido em reais.');return}
    const n=queue291.count([...selected],[...bands],showVolumes964,draft)
    hint.setText(n===1?'1 recomendação':n+' recomendações')
  }
  else{const count=oracleBag206(works,focus.f.path,[...selected],date(),collectionMeta,[...bands],taste,core.settings.oracleThemes30).length;hint.setText(count===0?'Nenhuma outra obra disponível.':count===1?'1 opção para sortear':count+' opções para sortear')}
 }
 const apply=button(foot,'Aplicar',async()=>{
   const draft=readPrice?.()
   if(draft===null||apply.disabled)return
   if(!readPrice){d.close();commit([...selected],bands582([...bands],kind),showVolumes964);return}
   apply.disabled=true
   try{
     if(await commit([...selected],bands582([...bands],kind),showVolumes964,draft)!==false)d.close()
   }finally{apply.disabled=false}
 })
 apply.addClass('ph-selected')
 paint();d.open()
}
// A native HTML title has no dependable touch-hover on iPadOS. Support
// an intentional hold without changing normal taps, scroll, mouse hover
// or the card's independent action buttons.
function ipad443(win){
 const p=require('obsidian').Platform,n=win?.navigator
 return !!(p?.isIosApp&&p.isTablet||/iPad/i.test(n?.userAgent||'')||n?.platform==='MacIntel'&&n.maxTouchPoints>1)
}
const tabletCSS443=`
/* A altura é compartilhada pelas barras. Preserve a aparência dos controles no iPad. */
.ph-home.ph-ipad443.ph-home.ph-home.ph-home .ph-bar:is(.filterWide313,.shelfTools21,.shelfFields21,.authorTools330,.p9-filters,.v-filters) > :is(input,select,button.ph-action),
.ph-home.ph-ipad443.ph-home.ph-home.ph-home .shelfSearch207 > :is(input,button.ph-action){
 margin:0!important;border-radius:5px!important;font-size:11.5px!important;line-height:1.2!important;box-shadow:none!important
}
.ph-home.ph-ipad443.ph-home.ph-home.ph-home .ph-bar:is(.filterWide313,.shelfTools21,.shelfFields21,.authorTools330,.p9-filters,.v-filters) > select{
 -webkit-appearance:none!important;appearance:none!important;
 color:var(--text-muted,#999)!important;background-color:transparent!important;
 border:1px solid var(--background-modifier-border)!important;
 padding:0 20px 0 7px!important;text-overflow:ellipsis;
 background-image:linear-gradient(45deg,transparent 46%,currentColor 48% 66%,transparent 68%),linear-gradient(-45deg,transparent 46%,currentColor 48% 66%,transparent 68%)!important;
 background-size:5px 5px!important;background-position:right 12px center,right 8px center!important;background-repeat:no-repeat!important
}
.ph-home.ph-ipad443.ph-home.ph-home.ph-home .ph-bar>select[data-default633="false"]{color:var(--text-normal,#ddd)!important}
`
// One delegated tooltip per document. The pointer never determines its position.
const themeTipDocuments902=new WeakMap()
function themeTipPosition902(anchor,tip,width,height){
 const left=Math.min(Math.max(12,anchor.left+anchor.width/2-tip.width/2),Math.max(12,width-tip.width-12))
 const gap=8,below=anchor.bottom+gap,above=anchor.top-tip.height-gap
 const top=below+tip.height<=height-12?below:above>=12?above:Math.max(12,Math.min(below,height-tip.height-12))
 return {left,top}
}
function themeTipParts902(text,kind){
 if(kind==='title')return [{text,color:null}]
 return text.split(' · ').map(t=>({text:t,color:themePalette30[t]||null})).filter(t=>t.text)
}
function watchThemeHold443(root,signal){
 const doc=root.ownerDocument,win=doc?.defaultView
 if(!doc?.addEventListener||!win||!doc.body)return
 root.classList.toggle('ph-ipad443',ipad443(win))
 const style=doc.createElement('style')
 style.textContent='@media (any-pointer:coarse){.ph-home [data-theme-tip443],.ph-home [data-theme-tip443] img{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}}'
 root.appendChild(style)
 let held=null,holdTimer=null,tip=null,hideTimer=null,suppressed=null,observer=null
 const hide=()=>{
  clearTimeout(hideTimer);hideTimer=null;observer?.disconnect();observer=null
  if(tip){if(themeTipDocuments902.get(doc)===tip)themeTipDocuments902.delete(doc);tip.remove();tip=null}
 }
 const cancel=()=>{clearTimeout(holdTimer);holdTimer=null;held=null}
 const reset=()=>{cancel();hide();suppressed=null}
 const match=(e,el)=>!!(el&&e.target&&(el===e.target||el.contains(e.target)))
 const selector='[data-theme-tip443]'
 const action='.ph-action,.creditFit1030,.by626,.ph-package102,input,textarea,select,a,[contenteditable="true"]'
 const find=target=>{
  if(!target?.closest||target.closest(action))return null
  let source=target.closest(selector)
  if(source?.matches('.regularPrice957')&&root.contains(source))return {anchor:source,source}
  const card=target.closest('.ph-card,.ph-tile,.p9-group,.resume650>div,.ratingExample447,.p11-feature')
  if(card&&root.contains(card)){
   if(!source||!card.contains(source))source=card.matches(selector)?card:card.querySelector(selector)
   if(source&&card.contains(source))return {anchor:card,source:card.matches(selector)?card:source}
  }
  if(!source||!root.contains(source))return null
  let parent=source.parentElement?.closest(selector)
  while(parent&&root.contains(parent)){source=parent;parent=source.parentElement?.closest(selector)}
  return {anchor:source,source}
 }
 const content=h=>{
  // The deck publishes its currently foregrounded member, not a retiring/back cover.
  const live=h.anchor.getAttribute('data-theme-tip-live902')
  const base=h.source.getAttribute('data-theme-tip443')||''
  return {text:live===null?base:live,kind:live===null?h.source.getAttribute('data-theme-tip-kind902'):'themes'}
 }
 const position=(h,popup)=>{
  const width=win.innerWidth||doc.documentElement.clientWidth,height=win.innerHeight||doc.documentElement.clientHeight
  const a=h.anchor.getBoundingClientRect(),r=popup.getBoundingClientRect(),pos=themeTipPosition902(a,r,width,height)
  popup.style.left=pos.left+'px';popup.style.top=pos.top+'px'
 }
 const show=h=>{
  if(held!==h||!root.contains(h.anchor)||!root.contains(h.source)||signal?.aborted)return
  hide()
  const popup=doc.createElement('div')
  popup.className='ph-theme-tip443';popup.setAttribute('role','tooltip')
  popup.style.cssText='position:fixed;z-index:10000;pointer-events:none;box-sizing:border-box;padding:7px 10px;border:1px solid var(--background-modifier-border,#47434f);border-radius:6px;background:var(--background-secondary,#1b1920);color:var(--text-normal,#e0dce7);box-shadow:0 5px 16px #0009;font:12px/1.4 var(--font-interface,system-ui);text-align:center;overflow-wrap:anywhere;white-space:normal;width:max-content;max-width:min(360px,calc(100vw - 24px));left:0;top:0;visibility:hidden'
  themeTipDocuments902.get(doc)?.remove()
  doc.body.appendChild(popup);tip=popup;themeTipDocuments902.set(doc,popup)
  let previous=null
  const render=()=>{
   if(tip!==popup||!popup.isConnected||!root.contains(h.anchor))return
   const {text,kind}=content(h),key=kind+'|'+text
   if(key===previous)return
   previous=key;popup.replaceChildren()
   if(!text){popup.style.visibility='hidden';return}
   themeTipParts902(text,kind).forEach((part,i)=>{
    if(i){const dot=doc.createElement('span');dot.textContent=' · ';dot.style.color='var(--text-muted,#938f8e)';popup.appendChild(dot)}
    const label=doc.createElement('span');label.textContent=part.text
    if(part.color)label.style.color=part.color
    if(kind!=='title')label.style.whiteSpace='nowrap';popup.appendChild(label)
   })
   position(h,popup);popup.style.visibility='visible';h.shown=true
  }
  render()
  if(win.MutationObserver){observer=new win.MutationObserver(render);observer.observe(h.anchor,{attributes:true,subtree:true,attributeFilter:['data-theme-tip443','data-theme-tip-live902','data-theme-tip-kind902']})}
 }
 const options={capture:true,passive:true,signal}
 root.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||held&&!held.mouse)return
  const target=find(e.target)
  if(!target){if(held?.mouse)reset();return}
  if(held?.mouse&&held.anchor===target.anchor)return
  reset()
  const h={...target,clickTarget:target.anchor,shown:false,mouse:true}
  held=h;holdTimer=setTimeout(()=>show(h),430)
 },options)
 root.addEventListener('pointerout',e=>{
  if(!held?.mouse)return
  const next=find(e.relatedTarget)
  if(!next||next.anchor!==held.anchor){cancel();hide()}
 },options)
 root.addEventListener('pointerdown',e=>{
  reset()
  if(!e.isPrimary||!['touch','pen'].includes(e.pointerType))return
  const target=e.target,info=find(target)
  if(!info||!content(info).text)return
  const button=target.closest?.('button')
  if(button&&button!==info.anchor&&info.anchor.contains(button)&&!button.classList.contains('open650'))return
  const h={...info,clickTarget:button||info.anchor,id:e.pointerId,x:e.clientX,y:e.clientY,shown:false}
  held=h;holdTimer=setTimeout(()=>show(h),430)
 },options)
 doc.addEventListener('pointermove',e=>{
  const h=held;if(!h||h.mouse||e.pointerId!==h.id)return
  if(Math.hypot(e.clientX-h.x,e.clientY-h.y)>12){if(h.shown)suppressed={el:h.clickTarget,until:Date.now()+900};cancel();hide()}
 },options)
 const end=e=>{
  const h=held;if(!h||h.mouse||e.pointerId!==h.id)return
  if(h.shown){suppressed={el:h.clickTarget,until:Date.now()+900};hideTimer=setTimeout(hide,3200)}
  cancel()
 }
 doc.addEventListener('pointerup',end,options)
 doc.addEventListener('pointercancel',end,options)
 doc.addEventListener('pointerdown',e=>{if(!root.contains(e.target))reset()},options)
 doc.addEventListener('scroll',()=>{if(held?.shown&&!held.mouse)suppressed={el:held.clickTarget,until:Date.now()+900};cancel();hide()},options)
 win.addEventListener('blur',reset,{signal});win.addEventListener('resize',reset,{signal})
 root.addEventListener('contextmenu',e=>{if(held&&!held.mouse&&match(e,held.anchor)||suppressed&&Date.now()<suppressed.until&&match(e,suppressed.el)){e.preventDefault();e.stopPropagation()}},{capture:true,passive:false,signal})
 root.addEventListener('click',e=>{
  if(held?.shown&&!held.mouse&&match(e,held.clickTarget)||suppressed&&Date.now()<suppressed.until&&match(e,suppressed.el)){
   e.preventDefault();e.stopImmediatePropagation();suppressed=null
  }
 },{capture:true,passive:false,signal})
 signal?.addEventListener('abort',reset,{once:true})
}

const shadeRoots206=new WeakSet()
function watchPress206(root){
 if(shadeRoots206.has(root))return
 shadeRoots206.add(root)
 // Na tela de toque, :active pode não acompanhar a duração do contato.
 const passive={passive:true,capture:true}
 let held=null,pointer
 const clear=()=>{
  held?.classList.remove('press206')
  held=null
 }
 root.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||!e.isPrimary)return
  clear()
  held=e.target.closest?.('.wish160,.half206,.mutedFocus206')
  pointer=e.pointerId
  held?.classList.add('press206','touchShade206')
 },passive)
 // Alguns navegadores conservam :hover após o toque. Volte a usá-lo com o mouse.
 root.addEventListener('pointerover',e=>{
  if(e.pointerType==='mouse')e.target.closest?.('.touchShade206')?.classList.remove('touchShade206')
 },passive)
 const end=e=>{if(e.pointerId===pointer)clear()}
 for(const t of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(t,end,passive)
}
const filling620=new WeakSet()
const gleipnir634=[["9781632367631","2019-03-19","192"],["9781632367648","2019-05-28","192"],["9781632367914","2019-07-23","193"],["9781632368355","2019-10-15","192"],["9781632368362","2019-11-19","192"],["9781632369093","2020-02-18","192"],["9781646510146","2020-08-18","192"],["9781646510429","2020-12-15","192"],["9781646511990","2021-06-22","192"],["9781646513598","2021-12-14","176"],["9781646513970","2022-07-12","192"],["9781646516377","2023-01-10","176"],["9781646516964","2023-09-12","192"],["9798888770429","2024-03-19","192"]]
function kod634(n){
 const [isbn,release,total]=gleipnir634[n-1]
 return {isbn,release,total,author:'Sun Takeda',publisher:'Kodansha',format:'Mangá',url:'https://images.penguinrandomhouse.com/cover/700jpg/'+isbn,alt:'https://covers.openlibrary.org/b/isbn/'+isbn+'-L.jpg?default=false'}
}
function asin571(x){return typeof x==='string'&&/^[a-zA-Z0-9]{10}$/.test(x)?x.toUpperCase():''}
function public571(raw){
 if(typeof raw!=='string'||raw.length>4096||!/^https:\/\//i.test(raw)||/[\s\\\x00-\x1f\x7f]/.test(raw))return false
 const u=new URL(raw)
 return !u.username&&!u.password&&!u.port&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(u.hostname)&&!/(^|\.)(localhost|local|internal|home|lan|onion|invalid|test|example|arpa|localdomain)$/i.test(u.hostname)
}
function amazon571(u){
 if(!/^(?:(?:www|m|smile)\.)?amazon\.com\.br$/i.test(u.hostname))return ''
 const id=u.pathname.match(/^\/(?:[^/]+\/)?(?:dp|gp\/product|gp\/aw\/d)\/([a-z0-9]{10})(?:\/ref=[^/]*)?\/?$/i)
 return asin571(id?.[1])
}
function clean571(u){
 if([...u.searchParams.keys()].some(k=>/^(?:x-amz-signature|signature|sig|hmac)$/i.test(k)))return u.href
 const id=amazon571(u)
 if(id){u.hostname='www.amazon.com.br';u.pathname='/dp/'+id}
 const pairs=u.search.slice(1).split('&').filter(raw=>{
  let name
  try{name=decodeURIComponent(raw.split('=')[0])}catch{return true}
  if(id&&/^(?:psc|th)=1$/i.test(raw))return false
  return !/^utm_|^(?:gclid|fbclid|msclkid)$/i.test(name)&&!(id&&/^(?:tag|ref_?|linkCode|linkId|creative|creativeASIN|camp|qid|sr|keywords|crid|sprefix|dib|dib_tag|pf_rd_.*|pd_rd_.*)$/i.test(name))
 })
 u.search=pairs.join('&')
 return u.href
}
function list571(values){
 if(!Array.isArray(values)||!values.length)throw Error('Use uma lista de links de compra.')
 return [...new Set(values.map(raw=>{
  const link=store639(raw)
  if(!link)throw Error('Use links HTTPS públicos de produto.')
  const u=new URL(link.url)
  if((link.name==='Amazon BR'&&u.hostname!=='amzn.to'&&!amazon571(u))||search571(u)||u.pathname==='/'&&!u.search)throw Error('Informe a página específica do produto.')
  return link.url
 }))]
}
function check571(o,fmt){
 if(!('asin' in o||'shopLinks639' in o))return
 if(fmt!==undefined&&!collect(fmt))throw Error('Compra incompatível com o formato.')
 if('asin' in o&&!(o.asin=asin571(o.asin)))throw Error('ASIN inválido. Use dez letras ou dígitos.')
 if('shopLinks639' in o){
  o.shopLinks639=list571(o.shopLinks639)
  const ids=new Set(o.shopLinks639.map(s=>amazon571(new URL(s))).filter(Boolean))
  if(ids.size&&o.asin&&!ids.has(o.asin))throw Error('ASIN divergente do link da Amazon BR.')
 }
}
function inferred571(m){
 const ids=new Set(urls639(m).map(store639).filter(Boolean).map(s=>amazon571(new URL(s.url))).filter(Boolean))
 return ids.size===1?[...ids][0]:''
}
function merge571(m,links){
 const old=urls639(m)
 if(m.shopLinks639!=null&&(!Array.isArray(m.shopLinks639)||m.shopLinks639.length!==old.length))throw Error('Confira os links existentes antes de acrescentar novas lojas.')
 const seen=new Set(old.map(s=>store639(s)?.url))
 return [...old,...links.filter(x=>!seen.has(x))]
}
function term571(m){
 const code=String(m.productCode||'').trim()
 if(m.format==='LEGO'&&code)return 'LEGO '+code
 const group=String(m.collection||'').split('/').pop().replace(/\.md$/i,'')
 const seen=new Set(),terms=[]
 for(let s of (m.format==='LEGO'?['LEGO',m.title]:[m.creator||m.author,code||group,m.title])){
  if(!s)continue
  s=String(s).replace(/\bvol(?:ume)?\.?\s*#?\s*\d+\b/gi,'').replace(/^\s*\d+\s+[-–—]\s+|(?:^|\s)#\d+\b|[®™]/g,' ')
  if(m.volume&&/^\d+$/.test(m.volume))s=s.replace(new RegExp('\\s*[-–—]\\s*0*'+Number(m.volume)+'$'),'')
  for(const word of s.split(/\s+/)){
   const key=folded(word).replace(/[^\p{L}\p{N}]/gu,'')
   if(key&&!seen.has(key)){seen.add(key);terms.push(word)}
  }
 }
 return terms.join(' ')
}
function search571(u){
 return /(?:^|\/)(?:search|busca|pesquisa|sch|s)(?:\/|$)/i.test(u.pathname)&&!amazon571(u)||/^\/(?:gp\/search|s\.html|buscar|resultados)(?:\/|$)/i.test(u.pathname)||u.pathname==='/'&&[...u.searchParams.keys()].some(k=>/^(q|k|s|search|query|term)$/i.test(k))
}

function automatic639(m){
 if(product570(m.format))return ['https://www.amazon.com.br/'+(asin571(m.asin)?'dp/'+asin571(m.asin):'s?k='+encodeURIComponent(term571(m)))]
 const v=volume150(m.title)
 const known=brWords(v.collection||m.title||'')==='gleipnir'&&/kodansha/i.test(m.publisher||'')?gleipnir634[+(m.volume||v.volume)-1]?.[0]:''
 const isbn=isbnBR(m.isbn)||known||''
 let asin=asin571(m.asin)?asin571(m.asin):''
 if(!asin&&isbn==='9798888770429')asin='B0C1YHD6QL'
 if(!asin&&isbn.startsWith('978')){
 const base=isbn.slice(3,12),d=(11-[...base].reduce((a,b,i)=>a+b*(10-i),0)%11)%11
 asin=base+(d===10?'X':d)
 }
 const q=isbn||[m.title,m.volume&&volumes22(m,[])&&!volume150(m.title).volume?'Vol. '+m.volume:'',m.creator,m.publisher,m.platform].filter(Boolean).join(' ')
 const amazon='https://www.amazon.com.br/'+(asin?'dp/'+asin:'s?k='+encodeURIComponent(q))
 return [amazon]
}
function store639(raw){
 try{
 if(!public571(raw))return
 const u=new URL(raw)
 if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||/\s/.test(raw))return
 const host=u.hostname.replace(/^www\./,'')
 const name=u.hostname==='store.steampowered.com'?'Steam':/(^|\.)amazon\.com\.br$|^amzn\.to$/.test(host)?'Amazon BR':/(^|\.)(mercadolivre\.com\.br|mercadolivre\.com|mercadolibre\.com|meli\.la)$/.test(host)?'Mercado Livre':host
 return {name,url:clean571(u)}
 }catch{}
}
function urls639(m){
 return Array.isArray(m.shopLinks639)?m.shopLinks639.filter(s=>typeof s==='string'):[]
}
const stock202=new Map()
function steamId202(v){
 return ['string','number'].includes(typeof v)&&/^[1-9]\d{0,9}$/.test(v)&&+v<=4294967295?String(v):''
}
function gameTerm202(t){
 return String(t||'').replace(/[™®©]/g,'').replace(/[’‘]/g,"'").replace(/\s*\((?:19|20)\d\d\)\s*$/,'').replace(/\s+/g,' ').trim()
}
function gameKey202(t){return words1710(gameTerm202(t).replace(/'/g,''))}
function pc202(m){
 return /\b(pc|windows|steam|linux|mac(?:os)?|mac os x|os x)\b/i.test([m.platform,m.platforms].flat().join(' '))
}
function steam202(id,title){
 return {name:'Steam',url:'https://store.steampowered.com/'+(steamId202(id)?'app/'+id+'/':'search/?term='+encodeURIComponent(title))}
}
function physical202(m){
 const q=[m.title,m.platform!=='Outra'&&m.platform,'mídia física'].filter(Boolean).join(' ')
 return {name:'Amazon BR',url:'https://www.amazon.com.br/'+( asin571(m.asin)?'dp/'+asin571(m.asin):'s?k='+encodeURIComponent(q))}
}
function matchGame202(rows,keys,year){
 const edition=/\s+(?:goty|game of the year)(?: edition)?$/
 const matches=(r,relaxed)=>(r.names||[r.name]).some(n=>{
  const k=gameKey202(n)
  return keys.includes(relaxed?k.replace(edition,''):k)
 })
 let hits=rows.filter(r=>matches(r,false))
 if(!hits.length)hits=rows.filter(r=>matches(r,true))
 if(year&&hits.some(r=>r.meta.release===year))hits=hits.filter(r=>r.meta.release===year)
 const ids=new Set(hits.map(r=>steamId202(r.meta.steamAppId)).filter(Boolean))
 if(ids.size||hits.some(r=>r.meta.pc202)){
  const sole=ids.size===1&&hits.every(r=>steamId202(r.meta.steamAppId))
  return {pc:true,id:sole?[...ids][0]:''}
 }
}
async function lookupGame202(m,term){
 const keys=[...new Set([m.title,m.original,...(Array.isArray(m.aliases)?m.aliases:[])].map(gameKey202).filter(Boolean))]
 if(!keys.length||term.length>350||/^https?:/i.test(term))return {}
 const year=String(m.release||'').slice(0,4)
 const key=JSON.stringify([keys,year])
 const prior=stock202.get(key)
 if(prior?.until>Date.now())return prior.task
 async function timed(fn,ms){
  let timer
  try{return await Promise.race([fn(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Tempo esgotado')),ms)})])}
  finally{clearTimeout(timer)}
 }
 async function resolve(){
  let failed=false
  try{
   const rows=await timed(()=>catalog('game',term),8000)
   const result=matchGame202(rows,keys,year)
   if(result)return result
  }catch{failed=true}
  try{
   const rows=await timed(()=>wd1710('wdGame',term,url=>{
    if(coverPause.get('www.wikidata.org')>Date.now())throw Error('Em pausa')
    return fetchCoverURL(url,true)
   },true),2300)
   const result=matchGame202(rows,keys,year)
   if(result)return result
   return {failed:failed&&!rows.some(r=>r.names.some(n=>keys.includes(gameKey202(n))))}
  }catch{return {failed,retry:true}}
 }
 if(stock202.size>=120)stock202.delete(stock202.keys().next().value)
 const record={until:Date.now()+1800000,task:resolve()}
 stock202.set(key,record)
 const result=await record.task
 if((result.failed||result.retry)&&stock202.get(key)===record)stock202.delete(key)
 return result
}
// Purchase links belong to a product. A box never supplies identifiers to its volumes.
function shortAmazon1021(raw){
 try{
  const u=new URL(raw)
  return public571(raw)&&['a.co','amzn.to'].includes(u.hostname)&&/^\/(?:d\/)?[A-Za-z0-9_-]+\/?$/.test(u.pathname)
 }catch{return false}
}
function productAsin1021(raw){
 try{return amazon571(new URL(raw))}catch{return ''}
}
async function expandAmazon1021(raw){
 if(!shortAmazon1021(raw))return ''
 let timer
 try{
  const response=await Promise.race([requestUrl({url:raw,method:'GET',throw:false}),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5000)})])
  if(!response||response.status<200||response.status>=400)return ''
  for(const url of [response.url,response.headers?.location,response.headers?.['content-location']]){
   const id=productAsin1021(url)
   if(id)return id
  }
  // Only trust a product page's own identifier, never links to related items.
  const html=String(response.text||'').slice(0,3000000)
  const ids=new Set()
  for(const [tag] of html.matchAll(/<(?:link|meta|input)\b[^>]{1,3000}>/gi)){
   const attr=k=>tag.match(new RegExp('\\s'+k+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1]||''
   if(attr('rel')==='canonical'||attr('property')==='og:url'){
    const code=productAsin1021(attr('href')||attr('content'))
    if(code)ids.add(code)
   }
   if(attr('id')==='ASIN'&&asin571(attr('value')))ids.add(asin571(attr('value')))
  }
  return ids.size===1?[...ids][0]:''
 }catch{return ''}finally{clearTimeout(timer)}
}
function boxAsin1021(input,feedback){
 let revision=0,pending=Promise.resolve(),auto='',found=[],started=false
 const cache=new Map()
 input.placeholder='Automático';input.maxLength=10;input.autocomplete='off'
 input.oninput=()=>{auto='';input.value=input.value.toUpperCase()}
 const update=urls=>{
  const token=++revision
  const short=urls.filter(shortAmazon1021)
  const codes=urls.map(productAsin1021).filter(Boolean)
  const apply=values=>{
   if(token!==revision)return
   found=[...new Set(values.filter(Boolean))]
   const id=found.length===1?found[0]:''
   if(!input.value||input.value===auto)input.value=auto=id
   else if(!started&&input.value===id)auto=id
   started=true
   feedback.setText(found.length>1?'Links de produtos diferentes na Amazon.':short.length&&!id&&!input.value?'Link curto sem resposta. Cole o link completo ou informe o ASIN.':'')
  }
  if(!short.length){apply(codes);pending=Promise.resolve();return}
  feedback.setText('Consultando a Amazon…')
  pending=Promise.all(short.map(url=>{
   if(!cache.has(url))cache.set(url,expandAmazon1021(url))
   return cache.get(url)
  })).then(ids=>apply([...codes,...ids]))
 }
 return {update,wait:async()=>{let p;do{p=pending;await p}while(p!==pending)},read:()=>{
  const value=input.value.trim().toUpperCase()
  if(value&&!asin571(value))throw Error('O ASIN deve ter dez letras ou números.')
  if(found.length>1||value&&found.length&&value!==found[0])throw Error('Confira o ASIN e os links da Amazon deste box.')
  return value||found[0]||''
 }}
}
function linkTitle1021(link,product=''){
 const label=String(link.title||'').trim()
 const title=label&&!/^(?:a\.co|amzn\.to)$/i.test(label)?label:shopStore102(link.url)
 return product&&title.toLowerCase()!==product.toLowerCase()?product+' · '+title:title
}
function boxLinks1021(b){
 const asin=asin571(b.asin)
 if(!asin||b.links.some(l=>productAsin1021(l.url)===asin||shortAmazon1021(l.url)))return b.links
 return [...b.links,{url:'https://www.amazon.com.br/dp/'+asin,title:'',preferred:false}]
}

function shopStore102(url){
 if(shortAmazon1021(url))return 'Amazon BR'
 return storeNames917[store915(url)]||store639(url)?.name||''
}
function shopButton102(host,icon,label,fn){
 const b=button(host,'',fn)
 setIcon(b,icon);b.setAttribute('aria-label',label)
 return b
}
function productLinks102(host,initial,verified=[],watch=null){
 const list=host.createDiv({cls:'ph-products102'}),rows=[]
 const notify=()=>watch?.update(rows.map(r=>r.url.value.trim()).filter(Boolean))
 const add=(item={})=>{
  const el=list.createDiv({cls:'ph-link102'})
  const head=el.createDiv({cls:'ph-tools102'}),name=head.createEl('span')
  const title=el.createEl('input',{placeholder:'Título opcional'}),url=el.createEl('input',{placeholder:'https://…'})
  title.value=item.title||'';title.maxLength=120;url.value=item.url||''
  title.setAttribute('aria-label','Título do link');url.setAttribute('aria-label','URL do produto')
  const paint=()=>{
   const store=shopStore102(url.value.trim())
   name.setText(store||'Link')
   title.placeholder='Título opcional'
   notify()
  }
  url.oninput=paint
  const row={el,title,url,preferred:!!item.preferred}
  const mark=()=>{for(const r of rows)r.star.setAttribute('aria-pressed',String(r.preferred))}
  row.star=shopButton102(head,'star','Link preferencial',()=>{
   const next=!row.preferred
   for(const r of rows)r.preferred=r===row&&next
   mark()
  })
  shopButton102(head,'trash-2','Remover link',()=>{rows.splice(rows.indexOf(row),1);el.remove();notify()})
  rows.push(row);mark();paint()
  url.onpaste=e=>{
   const lines=e.clipboardData.getData('text').split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
   if(lines.length<2)return
   e.preventDefault();url.value=lines.shift();paint()
   for(const link of lines)add({url:link})
  }
  return url
 }
 for(const link of initial)add(link)
 if(!initial.length&&!verified.length)add()
 for(const o of verified){
  if(initial.some(v=>curationShopKey903(v.url)===curationShopKey903(o.url)))continue
  const line=host.createDiv({cls:'ph-tools102'})
  line.createSpan({text:o.name+' · verificado'})
  shopButton102(line,'pencil','Personalizar link',()=>{line.remove();add({url:o.url}).focus()})
 }
 const addLink=button(host,'',()=>add().focus())
 addLink.addClass('ph-add102');setIcon(addLink,'plus');addLink.createSpan({text:'Adicionar link'})
 return ()=>{
  const links=[],seen=new Set()
  for(const r of rows){
   const title=r.title.value.trim(),raw=r.url.value.trim()
   if(!raw&&!title)continue
   const url=list571([raw])[0],key=curationShopKey903(url)
   if(!url800(url)||!string800(title))throw Error('Confira o endereço e o título do produto.')
   if(seen.has(key))throw Error('Este produto já está na lista.')
   seen.add(key);links.push({url,title,preferred:r.preferred})
  }
  return links
 }
}
function links102(m){
 return urls639(m).map(url=>({url,...(m.linkLabels102||[]).find(v=>v.url===url)}))
}
function editLinks639(core,file,m,apply){
 const d=new Modal(core.app),c=d.contentEl
 utility618(d);d.titleEl.setText('Links de Compra');c.addClass('ph-shop102')
 c.addClass('ph-productEditor1021');c.createEl('small',{text:titleCase252(m.title)})
 const verified=file?.path?shopMenu917(core,file,m,null).options.filter(o=>!o.search):[]
 const read=productLinks102(c,links102(m),verified),note=c.createEl('small',{cls:'ph-error102'})
 const foot=c.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>d.close())
 button(foot,'Aplicar',()=>{
  try{const links=read();apply(links.map(v=>v.url),links.filter(v=>v.title||v.preferred));d.close()}
  catch(e){note.setText(e.message)}
 },true)
 d.open()
}
function chooseBoxCover1022(core,current,apply){
 const modal=new Modal(core.app),host=modal.contentEl
 utility618(modal);modal.titleEl.setText('Capa do Box');host.addClass('ph-shop102')
 const search=host.createEl('input',{type:'search',placeholder:'Buscar imagem no vault'})
 quietField657(search,search.placeholder)
 const files=core.app.vault.getFiles().filter(f=>/\.(webp|jpe?g|png)$/i.test(f.path))
 const list=host.createDiv({cls:'ph-coverList1022'})
 const choose=path=>{apply(path);modal.close()}
 const render=()=>{
  list.empty()
  const needle=search.value.trim().toLowerCase()
  const matches=files.filter(f=>f.path.toLowerCase().includes(needle))
  if(!matches.length)list.createEl('small',{text:'Nenhuma imagem encontrada.'})
  let shown=0
  const more=()=>{
   for(const file of matches.slice(shown,shown+24)){
    const item=button(list,'',()=>choose(file.path),file.path===current)
    const image=item.createEl('img');image.loading='lazy';image.alt=''
    image.src=core.app.vault.getResourcePath(file)
    item.createSpan({text:file.path})
   }
   shown+=24
   if(shown<matches.length){
    const next=button(list,'Mostrar mais',()=>{next.remove();more()})
   }
  }
  more()
 }
 search.oninput=render
 const foot=host.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>modal.close())
 button(foot,'Usar Capa da Coleção',()=>choose(''),!current)
 modal.open();render();search.focus()
}
function boxEditor102(core,m,members,title,done){
 const d=new Modal(core.app),c=d.contentEl
 utility618(d);d.titleEl.setText('Boxes');c.addClass('ph-shop102','ph-boxEditor1021')
 const toolbar=c.createDiv({cls:'ph-bar1021'})
 toolbar.createEl('strong',{text:title||'Coleção'})
 const mode={value:m.boxMode102||'auto'}
 const switcher=toolbar.createDiv({cls:'ph-recommend1022'})
 switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Recomendar')
 const updateMode=()=>{for(const option of switcher.children)option.setAttribute('aria-pressed',String(mode.value===option.dataset.mode))}
 for(const [value,text,hint] of [
  ['auto','Automático','Priorizar o box até a primeira aquisição'],
  ['box','Somente Box','Recomendar o box enquanto faltar algum volume'],
  ['single','Individuais','Recomendar os volumes avulsos']
 ]){
  const option=button(switcher,text,()=>{mode.value=value;updateMode()})
  option.dataset.mode=value;option.title=hint
 }
 updateMode()
 const rail=c.createDiv({cls:'ph-rail1021'}),tabs=rail.createDiv()
 const select=active=>{
  for(const item of drafts){
   item.body.hidden=item!==active
   item.tab.setAttribute('aria-pressed',String(item===active))
  }
  if(active)active.tab.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 const panels=c.createDiv({cls:'ph-panels102'}),drafts=[]
 const add=(box={})=>{
  const body=panels.createDiv({cls:'ph-box102'})
  const tab=button(tabs,'',()=>select(draft))
  const identity=body.createDiv({cls:'ph-id1021'})
  const name=formField(identity,'Título',box.title||'Box '+title)
  const status=formField(identity,'Acervo',boxState1021(box),[['wish','Wishlist'],['owned','Tenho'],['none','Nenhum']])
  status.title='Estado do box. Para adquirir também os volumes, use a ficha da coleção.'
  setIcon(tab,'package')
  const tabLabel=tab.createSpan()
  const update=()=>tabLabel.setText(name.value.trim()||'Novo box')
  overflowHint1031(tab,()=>tabLabel.textContent,tabLabel)
  name.oninput=update;update()
  const pair=body.createDiv({cls:'ph-pair102'})
  const asin=formField(pair,'ASIN',box.asin||'')
  const isbn=formField(pair,'ISBN',box.isbn),price=formField(pair,'Preço (R$)',box.price?(box.price/100).toFixed(2).replace('.',','):'')
  price.inputMode='decimal'
  const feedback=body.createEl('small',{cls:'ph-lookup1021'}),watch=boxAsin1021(asin,feedback)
  const foot=body.createDiv({cls:'ph-settings1021'})
  const id=box.id||'b'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  const art={value:m.boxCovers102?.[id]||''}
  const cover=button(foot,'',()=>chooseBoxCover1022(core,art.value,path=>{art.value=path;paintCover()}))
  cover.addClass('ph-cover1022');cover.setAttribute('aria-haspopup','dialog')
  const paintCover=()=>{
   cover.empty();setIcon(cover,'image');cover.createSpan({text:'Capa'})
   cover.title=art.value||'Usar capa da coleção'
   cover.classList.toggle('custom1022',!!art.value)
  }
  paintCover()
  const check=(parent,label,value)=>{
   const line=parent.createEl('label',{cls:'ph-check102'}),input=line.createEl('input',{type:'checkbox'})
   input.checked=value;line.createEl('span',{text:label});return input
  }
  const all=check(foot,'Toda a coleção',!box.members?.length),volumes=body.createDiv({cls:'ph-vol102'})
  const picks=members.map(x=>{
   const key=assetId820(x.f,x.m,core.settings)
   return [key,check(volumes,(x.m.volume?x.m.volume+' · ':'')+x.m.title,all.checked||box.members.includes(key))]
  })
  all.onchange=()=>{volumes.hidden=all.checked};all.onchange()
  const missing=(box.members||[]).filter(key=>!picks.some(([k])=>k===key))
  if(missing.length)volumes.createEl('small',{text:'Volumes fora da coleção preservados · '+missing.length})
  const section=body.createDiv({cls:'ph-linkSection1021'})
  section.createEl('strong',{text:'Links de compra'})
  const links=productLinks102(section,box.links||[],[],watch)
  const draft=()=>{
   const selected=all.checked?[]:[...picks.filter(([,v])=>v.checked).map(([k])=>k),...missing]
   if(!string800(name.value.trim())||!name.value.trim()||!all.checked&&!selected.length)throw Error('Informe o título e selecione os volumes.')
   const amount=price.value.trim().replace(',','.')
   if(amount&&(!/^\d{1,7}(\.\d{1,2})?$/.test(amount)||+amount<=0||+amount>1000000))throw Error('Confira o preço do box.')
   const code=isbn.value.trim()
   if(code&&!isbnBR(code))throw Error('Confira o ISBN do box.')
   const path=art.value.trim()
   if(path&&path!==m.boxCovers102?.[id]&&(!/\.(webp|jpe?g|png)$/i.test(path)||!core.app.vault.getAbstractFileByPath(path)))throw Error('Selecione uma imagem do vault.')
   const amazon=watch.read()
   return {id,...(amazon?{asin:amazon}:{}),owned:status.value==='owned',wishlist:status.value==='wish',title:name.value.trim(),members:selected,links:links(),isbn:code,...(amount?{price:Math.round(+amount*100)}:{}),path}
  }
  Object.assign(draft,{body,tab,watch})
  drafts.push(draft)
  shopButton102(foot,'trash-2','Remover box',()=>{
   body.remove();tab.remove();drafts.splice(drafts.indexOf(draft),1);select(drafts[0])
  })
  if(!box.id||drafts.length===1)select(draft)
  else body.hidden=true
 }
 for(const b of m.purchaseBoxes102||[])add(b)
 const create=shopButton102(rail,'plus','Adicionar box',()=>add())
 create.createSpan({text:'Adicionar box'})
 const note=c.createEl('small',{cls:'ph-error102'}),foot=c.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Aplicar',async()=>{
  try{
   if(save.disabled)return
   save.disabled=true;panels.inert=true;rail.inert=true
   await Promise.all(drafts.map(read=>read.watch.wait()))
   if(!c.isConnected)return
   const boxes=drafts.map(read=>{try{return read()}catch(e){select(read);throw e}}),art={}
   for(const b of boxes){if(b.path)art[b.id]=b.path;delete b.path}
   if(boxes.length){m.purchaseBoxes102=boxes;m.boxMode102=mode.value}
   else{delete m.purchaseBoxes102;delete m.boxMode102}
   if(Object.keys(art).length)m.boxCovers102=art
   else delete m.boxCovers102
   done();d.close()
  }catch(e){note.setText(e.message)}finally{save.disabled=false;panels.inert=false;rail.inert=false}
 },true)
 d.open()
}

function boxPartialAdvantage1025(core,scope,b,g,missing,commerce){
 if(!commerce||!missing.length)return false
 const boxOffer=commerce.cur?.boxMap?.get(b.id)?.offers?.[0]
 const boxObs=boxOffer?null:regularBoxPrice1025(core,scope,b,g)
 const boxPrice=boxOffer?.price??boxObs?.price??null
 if(!Number.isSafeInteger(boxPrice)||boxPrice<=0)return false
 let sum=0,allPriced=true,hasScarcity=false
 for(const x of missing){
  if(commerce.rare?.map?.has(x.f.path)){hasScarcity=true;continue}
  const offer=commerce.cur?.map?.get(x.f.path)?.offers?.[0]
  if(offer&&Number.isSafeInteger(offer.price)){sum+=offer.price;continue}
  const obs=workObservation960(core,scope,x)
  if(obs?.available===false){hasScarcity=true;continue}
  if(obs?.available&&Number.isSafeInteger(obs.price)&&!obs.used){sum+=obs.price;continue}
  allPriced=false
 }
 return (allPriced&&boxPrice<sum)||hasScarcity
}
function boxes102(core,groups,works,scope,commerce=null){
 const byPath=new Map()
 for(const g of groups){
  if(!g.m.purchaseBoxes102?.length)continue
  const members=members22(works,g.f.path).filter(x=>scope.full.has(g.f.path)===scope.full.has(x.f.path))
  const ids=new Map(members.map(x=>[assetId820(x.f,x.m,core.settings),x]))
  for(const b of g.m.purchaseBoxes102){
   const rows=b.members.length?b.members.map(k=>ids.get(k)).filter(Boolean):members
   const missing=rows.filter(x=>!x.m.owned)
   const complete=!b.members.length||rows.length===b.members.length
   const mode=g.m.boxMode102||'auto'
   const partialOk=mode==='auto'&&missing.length<rows.length&&boxPartialAdvantage1025(core,scope,b,g,missing,commerce)
   const priority=boxState1021(b)==='wish'&&complete&&missing.length>0&&(mode==='box'||mode==='auto'&&(missing.length===rows.length||partialOk))
   const box={...b,rows,missing,priority,mode,group:g,art:g.m.boxCovers102?.[b.id]||g.m.cover}
   for(const x of rows){
    if(!byPath.has(x.f.path))byPath.set(x.f.path,[])
    byPath.get(x.f.path).push(box)
   }
  }
 }
 return byPath
}
function priorityBoxes102(core,groups,works,scope,taste,commerce=null){
 const selected=new Map()
 const boxes=[...new Set([...boxes102(core,groups,works,scope,commerce).values()].flat())].filter(b=>b.priority)
 const boxCost=b=>commerce?.cur?.boxMap?.get(b.id)?.offers?.[0]?.price??regularBoxPrice1025(core,scope,b,b.group)?.price??b.price??Infinity
 boxes.sort((a,b)=>Number(b.mode==='box')-Number(a.mode==='box')||b.missing.length-a.missing.length||boxCost(a)-boxCost(b))
 for(const b of boxes){
  if(b.missing.some(x=>selected.has(x.f.path)))continue
  const scores=b.missing.map(x=>taste.evaluate(x)?.score).filter(Number.isFinite)
  b.score=scores.length?Math.round(10*scores.reduce((a,v)=>a+v,0)/scores.length)/10:null
  for(const x of b.missing)selected.set(x.f.path,b)
 }
 return selected
}
// A wishlist do box pode ser independente das fichas dos volumes.
function boxWishes1021(packages,rows,today){
 const represented=new Set(rows.filter(r=>!r.mode||r.mode==='Comprar').map(r=>r.x.f.path))
 const added=[]
 for(const b of new Set(packages.values())){
  if(!b.wishlist||b.missing.some(x=>represented.has(x.f.path))||dropped209(b.group.m))continue
  const x=b.missing.find(v=>!v.m.phExample161&&!future261(b.group.m,v.m,today))
  if(x)added.push({x,b})
 }
 return added
}
function drawBox102(core,go,b,x,cover,signal,markedTitle,displayAuthor,reason,boxFlag=null,boxPriceObs=null){
 const valid=v=>!!coverFile281(core.app,v)
 const custom=b.art&&{...b.group,m:{...b.group.m,cover:b.art}}
 const front=custom&&valid(custom)?{...custom,manualArt1026:true}:collectionArt1715(b.group,b.rows,x,valid)
 const pile=go.createDiv({cls:'ph-boxArt1023'})
 pile.setAttribute('aria-hidden','true')
 cover(pile.createDiv({cls:'ph-art'}),front)
 const copy=go.createDiv({cls:'copy650'})
 const label=b.title.replace(/^box(?:\s+|[\s:·–—-]+)(?:[:·–—-]\s*)?/i,'').trim()
 const name=!label||/^box$/i.test(label)?b.group.m.title:/^\d+$/.test(label)?b.group.m.title+' · '+label:label
 const heading=copy.createEl('strong',{text:name})
 const badge=heading.createSpan({cls:'ph-package102'})
 setIcon(badge,'package');badge.setAttribute('role','img')
 badge.setAttribute('aria-label','Box · '+(b.rows.length-b.missing.length)+'/'+b.rows.length+' adquiridos')
 heading.prepend(badge)
 markedTitle(heading,b.group)
 const update=creditLine1030(copy.createEl('small',{cls:'homeAuthor291'}),collectionCredit1030(b.group,b.rows,front,displayAuthor).authors)
 deck700(core,go,pile,front,b.rows,false,cover,signal,undefined,undefined,item=>update(collectionCredit1030(b.group,b.rows,item,displayAuthor).authors))
 if(boxFlag){
  curationPriceLine900(copy,boxFlag)
 }else if(boxPriceObs){
  regularBoxPriceLine1025(copy,boxPriceObs)
 }else if(b.price){
  const line=copy.createEl('small',{cls:'regularPrice957 manualPrice968 ph-boxPrice102',text:curationPrice900(b.price)})
  quiet657(line,'Preço do box')
 }else if(reason&&!/^(?:box\b|wishlist$|curadoria$|difícil de encontrar$)/i.test(reason)){
  copy.createEl('small',{cls:'recommendReason370',text:present(reason)})
 }
}
function searches102(m,links){
 const options=searchOptions917({...m,format:'Livro'})
 if(!options.length)return []
 const phrase=[m.title,m.volume&&!volume150(m.title).volume?'Vol. '+m.volume:'',m.creator,m.publisher].filter(Boolean).join(' ')
 const q=encodeURIComponent(phrase),isbn=isbnBR(m.isbn)
 options.push({name:'Shopee',url:'https://shopee.com.br/search?keyword='+q},{name:'Estante Virtual',url:'https://www.estantevirtual.com.br/busca?q='+(isbn||q)})
 const stores=new Set(links.map(l=>shopStore102(l.url)))
 return options.filter(o=>!stores.has(o.name))
}
function boxState1021(b){
 return b.owned?'owned':b.wishlist===false?'none':'wish'
}
async function changeBox1021(core,b,state){
 const next={owned:state==='owned',wishlist:state==='wish'}
 const prior={owned:b.owned,wishlist:b.wishlist}
 const change=async(expected,values)=>{
  await core.app.fileManager.processFrontMatter(b.group.f,data=>{
   const target=data.purchaseBoxes102?.find(v=>v.id===b.id)
   if(data.type!=='collection'||!target||target.owned!==expected.owned||target.wishlist!==expected.wishlist||
    JSON.stringify(target.members)!==JSON.stringify(b.members))throw Error('O box mudou. Reabra a coleção.')
   for(const key of ['owned','wishlist']){
    if(values[key]===undefined)delete target[key]
    else target[key]=values[key]
   }
  })
 }
 await change(prior,next)
 return ()=>change(next,prior)
}
function shopPopup1021(pos,entries,options=[]){
 const {Menu}=require('obsidian'),menu=new Menu()
 for(const [name,icon,fn] of entries)menu.addItem(item=>item.setTitle(name).setIcon(icon).onClick(fn))
 if(options.length){
  menu.addSeparator()
  menu.addItem(item=>item.setTitle('Pesquisar nas Lojas').setIcon('search').onClick(()=>{
   shopPopup1021(pos,options.map(o=>[o.name,'external-link',()=>window.open(o.url,'_blank','noopener,noreferrer')]))
  }))
 }
 menu.dom?.classList.add('ph-buy1021')
 menu.showAtPosition(pos)
}
function collectionMenu1021(core,g,anchor,focus=null){
 const scope=partnerScope240(core),rect=anchor.getBoundingClientRect(),pos={x:rect.left,y:rect.bottom}
 const index=boxes102(core,[g],scope.rows,scope)
 const resolved=new Map([...index.values()].flat().map(b=>[b.id,b]))
 const choices=g.m.purchaseBoxes102.map(b=>resolved.get(b.id)||{...b,group:g,missing:[],rows:[]})
 const show=b=>{
  const change=async state=>{
   try{
    const undo=await changeBox1021(core,b,state)
    core.refresh()
    const msg=document.createDocumentFragment(),line=document.createElement('div')
    msg.appendChild(line);line.createSpan({text:b.title+' · '+(state==='wish'?'Wishlist':state==='owned'?'Tenho':'Removido')+' '})
    const notice=new Notice(msg,12000)
    button(line,'Desfazer',async()=>{notice.hide();try{await undo();core.refresh()}catch(e){new Notice(e.message)}})
   }catch(e){new Notice(e.message)}
  }
  const state=boxState1021(b),links=boxLinks1021(b).slice().sort((a,b)=>Number(b.preferred)-Number(a.preferred))
  const product={title:/\bbox\b/i.test(b.title)?b.title:'Box '+b.title,format:g.m.format||'Livro',isbn:b.isbn,asin:b.asin}
  const profile=scope.full.has(g.f.path)?'partner':'me',bm=boxCommerceMeta1025(b,g)
  const verifiedDests=destinations917(core,profile,b.id,bm)
  const boxCuration=curationMode900(core.settings)?curationContext900(core,scope,[],Date.now(),'Recomendado').boxMap?.get(b.id):null
  const seenKeys=new Set(),items=[]
  for(const o of boxCuration?.offers||[]){
   const k=curationShopKey903(o.url)
   if(seenKeys.has(k))continue
   seenKeys.add(k)
   const name=[shopStore102(o.url)||o.store,'Curadoria',curationPrice900(o.price),o.condition==='used'?'Usado':null,o.shipping!==undefined?'Frete '+curationPrice900(o.shipping):null].filter(Boolean).join(' · ')
   items.push([name,'sparkles',()=>openShop919(core,g.f,product,o.url,null,true)])
  }
  for(const l of links){
   const k=curationShopKey903(l.url)
   if(seenKeys.has(k))continue
   seenKeys.add(k)
   items.push([linkTitle1021(l),'shopping-bag',()=>{
    try{openShop919(core,g.f,product,list571([l.url])[0],null,true)}catch{new Notice('Confira o link do box.')}
   }])
  }
  for(const [k,d] of verifiedDests){
   if(seenKeys.has(k))continue
   seenKeys.add(k)
   items.push([d.name,'shopping-bag',()=>openShop919(core,g.f,product,d.url,null,true)])
  }
  if(state!=='owned')items.push(['Marcar como Tenho','bookmark-check',()=>b.missing.length?acquireBox102(core,b):change('owned')])
  if(state!=='wish')items.push(['Adicionar à Wishlist','shopping-bag',()=>change('wish')])
  if(state==='owned')items.push(['Desmarcar Tenho','bookmark-minus',()=>change('none')])
  shopPopup1021(pos,items,searches102(product,[...links,...[...verifiedDests.values()].map(d=>({url:d.url}))]))
 }
 if(focus||choices.length===1)return show(focus||choices[0])
 shopPopup1021(pos,choices.map(b=>[b.title+' · '+({owned:'Tenho',wish:'Wishlist',none:'Definir'})[boxState1021(b)],'package',()=>show(b)]))
}

async function acquireBox102(core,b){
 const d=new Modal(core.app),c=d.contentEl
 utility618(d);d.titleEl.setText('Marcar box como Tenho');c.addClass('ph-shop102')
 c.createEl('small',{text:b.title})
 const picks=b.missing.map(x=>{
  const row=c.createEl('label',{cls:'ph-check102'}),input=row.createEl('input',{type:'checkbox'})
  input.checked=true;row.createSpan({text:x.m.title})
  return {x,input}
 })
 const foot=c.createDiv({cls:'ph-foot'})
 button(foot,'Cancelar',()=>d.close())
 const save=button(foot,'Confirmar',async()=>{
  const chosen=picks.filter(p=>p.input.checked)
  if(save.disabled||!chosen.length)return
  save.disabled=true
  const changes=[],manager=core.app.fileManager
  let restoreBox=null
  const undo=async()=>{
   let conflicts=0
   if(restoreBox)try{await restoreBox()}catch{conflicts++}
   for(const {f,prior} of changes.slice().reverse()){
    try{await manager.processFrontMatter(f,data=>{
     if(data.type!=='work'||data.owned!==true||data.wishlist!==false)throw Error()
     for(const k of ['owned','wishlist'])if(prior[k]===undefined)delete data[k];else data[k]=prior[k]
    })}catch{conflicts++}
   }
   core.refresh();new Notice(conflicts?'Confira o acervo · '+conflicts+' fichas mudaram.':'Aquisição desfeita.')
  }
  try{
   const scope=partnerScope240(core),g=scope.rows.find(x=>x.f.path===b.group.f.path)
   const current=g&&boxes102(core,[g],scope.rows,scope).get(chosen[0].x.f.path)?.find(t=>t.id===b.id)
   if(!current||current.missing.length!==b.missing.length||current.owned!==b.owned||current.wishlist!==b.wishlist)throw Error('A composição ou o acervo mudou. Reabra o box.')
   for(const {x} of chosen){
    if(!current?.missing.some(y=>y.f.path===x.f.path))throw Error('Confira os volumes do box.')
    const prior={}
    await manager.processFrontMatter(x.f,data=>{
     if(data.type!=='work'||data.owned||data.wishlist!==x.m.wishlist)throw Error('A ficha mudou. Confira o acervo.')
     prior.owned=data.owned;prior.wishlist=data.wishlist;data.owned=true;data.wishlist=false
    })
    changes.push({f:x.f,prior})
   }
   if(chosen.length===current.missing.length&&(!b.members.length||b.members.length===current.rows.length))restoreBox=await changeBox1021(core,b,'owned')
   d.close();core.refresh()
   const message=document.createDocumentFragment(),line=document.createElement('div')
   message.appendChild(line);line.createSpan({text:'Adicionados ao acervo · '+changes.length+' '})
   const notice=new Notice(message,15000)
   button(line,'Desfazer',()=>{notice.hide();undo()})
  }catch(e){if(changes.length)await undo();new Notice(e.message);d.close()}
 },true)
 d.open()
}
function menuProducts102(core,file,m,offers,options,focus,flag){
 const scope=partnerScope240(core),paths=new Set([m.collection,...extra22(m).map(a=>a.path)])
 const groups=scope.rows.filter(x=>x.m.type==='collection'&&paths.has(x.f.path))
 const boxes=boxes102(core,groups,scope.rows,scope).get(file.path)||[]
 boxes.sort((a,b)=>Number(b.id===focus?.id)-Number(a.id===focus?.id)||Number(b.priority)-Number(a.priority))
 const custom=links102(m),key=curationShopKey903,seen=new Set(),entries=[],direct=[]
 const manual=(url,product)=>()=>{
  try{const safe=list571([url])[0];openShop919(core,file,product,safe,null,true)}
  catch{new Notice('Confira o link do produto.')}
 }
 for(const o of [...offers,...options.filter(v=>!v.search),...custom]){
  const k=key(o.url)
  if(seen.has(k))continue
  const link=custom.find(v=>key(v.url)===k)
  const verified=offers.includes(o)||options.includes(o)
  if(!verified){
   if(m.format==='Jogo'&&(!allowed915(m,o.url)||steamProduct917(o.url)&&steamId202(m.steamAppId)&&steamProduct917(o.url)!==steamId202(m.steamAppId)))continue
   try{list571([o.url])}catch{continue}
  }
  seen.add(k);direct.push(o)
  const store=shopStore102(o.url)
  const name=[link?.title||store,o.price?'Curadoria':null,o.price?curationPrice900(o.price):null,o.condition==='used'?'Usado':null,o.shipping!==undefined?'Frete '+curationPrice900(o.shipping):null].filter(Boolean).join(' · ')
  entries.push({rank:link?.preferred?0:o.price?1:2,item:[name,o.price?'sparkles':'shopping-bag',verified?()=>openShop919(core,file,m,o.url,o.price?flag:null):manual(o.url,m)]})
 }
 for(const b of boxes){
  const product={title:/\bbox\b/i.test(b.title)?b.title:'Box '+b.title,format:'Livro',isbn:b.isbn}
  for(const link of boxLinks1021(b)){
   if(seen.has(key(link.url)))continue
   seen.add(key(link.url))
   entries.push({rank:(b.priority||b.id===focus?.id?-3:3)+(link.preferred?0:1),item:[linkTitle1021(link,b.title),'package',manual(link.url,product)]})
  }
 }
 const search=[]
 if(printed700({...m,type:'work'})){
  const targets=[...direct,...boxes.flatMap(boxLinks1021)]
  const options=searches102(m,targets)
  if(options.length)search.push([options,'Pesquisar nas Lojas'])
 }else if(!direct.length)for(const o of options.filter(o=>o.search))entries.push({rank:5,item:['Buscar · '+o.name,'search',()=>window.open(o.url,'_blank','noopener,noreferrer')]})
 return {entries:entries.sort((a,b)=>a.rank-b.rank).map(v=>v.item),search}
}
// Uma página só pode ser aberta como produto da edição e do perfil conferidos.
function steamProduct917(url){
 try{
  const u=new URL(url)
  return u.hostname==='store.steampowered.com'?steamId202(u.pathname.match(/^\/app\/(\d+)(?:\/[^/]*)?\/?$/i)?.[1]):''
 }catch{return ''}
}
const storeNames917={'amazon.com.br':'Amazon BR','mercadolivre.com.br':'Mercado Livre','shopee.com.br':'Shopee','estantevirtual.com.br':'Estante Virtual',steam:'Steam'}
function destinations917(core,profile,id,m,now=Date.now()){
 const doc=core.sync800?.links917,items=new Map()
 if(!id||doc?.schema!=='phantasmagoria/links/1'||!curationFresh900(doc,now))return items
 const group=doc.profiles?.[profile]
 const links=group&&Object.hasOwn(group,id)&&group[id]
 if(!Array.isArray(links))return items
 const names=storeNames917
 const app=steamId202(m.steamAppId)||urls639(m).map(steamProduct917).find(Boolean)
 const recorded=asin571(m.asin)
 const isbn=isbnBR(m.isbn)
 for(const url of links){
  if(!curationURL900(url)||!allowed915(m,url))continue
  const store=store915(url),u=new URL(url)
  if(!names[store]||u.pathname==='/'||search571(u))continue
  if(store==='amazon.com.br'){
   const code=amazon571(u)
   if(!code||(recorded&&code!==recorded)||(isbn&&isbnBR(code)&&isbnBR(code)!==isbn))continue
  }
  if(store==='steam'){
   const target=steamProduct917(url)
   if(!target||app&&target!==app)continue
  }else if(m.format==='Jogo'&&app)continue
  const key=curationShopKey903(url)
  if(!items.has(key))items.set(key,{name:names[store],url})
 }
 if(m.format==='Jogo'&&[...items.values()].some(x=>x.name==='Steam')){
  for(const [k,v] of items)if(v.name!=='Steam')items.delete(k)
 }
 return items
}
function verifiedOffers917(row,core,view,items,now,m,profile,rare=false,priceSettings=core.settings){
 const links=core.sync800?.links917
 return visibleOffers914(row,priceSettings,view,now,rare).flatMap(o=>{
  const dest=items.get(curationShopKey903(o.url))
  if(o.validUntil){
   // A promoção tem seu próprio prazo. Nunca redirecionar para outro produto ou país.
   if(m.format!=='Jogo')return []
   const app=steamProduct917(o.url),known=steamId202(m.steamAppId)
   const listed=urls639(m).map(steamProduct917).filter(Boolean)
   if(known&&known!==app||listed.length&&!listed.includes(app))return []
   if(curationFresh900(links,now)){
    if(!known)return dest?.url===o.url?[o]:[]
    return [...items.values()].some(d=>steamDealApp935(d.url)===app)?[o]:[]
   }
   // A URL da oferta basta com o AppID confirmado, salvo remoção posterior na lista.
   if(!known)return []
   if(curationTime900(links?.generatedAt)>=curationTime900(o.checkedAt)&&
      !links.profiles?.[profile]?.[row.id]?.some(url=>steamDealApp935(url)===app))return []
   return [o]
  }
  return dest?[{...o,url:dest.url}]:[]
 })
}
function searchOptions917(m){
 const game=m.format==='Jogo'
 if(game&&(steamId202(m.steamAppId)||pc202(m)||urls639(m).some(steamProduct917))){
  const term=gameTerm202(m.title)
  return term?[{...steam202('',term),search:true}]:[]
 }
 const title=String(m.title||'').trim()
 const volume=m.volume&&!/\bvol(?:ume)?\.?\s*#?\s*\d/i.test(title)?'Vol. '+m.volume:''
 const parts=game?[title,m.platform!=='Outra'&&m.platform,'mídia física']:product570(m.format)?[m.format==='LEGO'?'LEGO':m.format==='Figures'?'Pokémon Select Vinyl 10 cm':'',m.productCode,title]:[title,volume,m.publisher,m.edition]
 const term=isbnBR(m.isbn)||parts.filter(x=>typeof x==='string'&&x.trim()).join(' ').trim()
 if(!term)return []
 const options=[{name:'Amazon BR',url:'https://www.amazon.com.br/s?k='+encodeURIComponent(term),search:true}]
 options.push({name:'Mercado Livre',url:'https://lista.mercadolivre.com.br/'+encodeURIComponent((parts.filter(x=>typeof x==='string'&&x.trim()).join(' ').trim()||term).replace(/[\s/]+/g,'-')),search:true})
 return options
}
function missingShop919(response){
 if([404,410].includes(response?.status))return true
 if(response?.status!==200)return false
 const html=String(response.text||'').slice(0,300000)
 const headings=Array.from(html.matchAll(/<(title|h1)\b[^>]*>([\s\S]*?)<\/\1>/gi),v=>v[2].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')).join(' ')
 return /\b404\b.{0,30}\b(error|erro|not found)|page not found|document not found|página (?:não encontrada|inexistente)|não (?:foi possível encontrar (?:esta|essa) página|encontramos (?:esta|essa) página)|produto não encontrado|anúncio (?:finalizado|encerrado|inexistente)/i.test(headings)
}
const openingShop919=new Set()
async function openShop919(core,file,m,url,flag=null,manual=false){
 if(openingShop919.has(url))return
 openingShop919.add(url)
 let timer
 try{
  const profile=!flag&&file&&partnerScope240(core).full.has(file.path)?'partner':'me'
  const id=!flag&&file&&assetId820(file,m,core.settings)
  const verified=()=>manual?list571([url])[0]===url:flag?shopMenu917(core,file,m,flag).offers.some(o=>o.url===url):
   destinations917(core,profile,id,m).get(curationShopKey903(url))?.url===url
  let broken=!verified()
  if(!broken){
   try{
    const res=await Promise.race([requestUrl({url,method:'GET',throw:false}),new Promise(ok=>{timer=setTimeout(()=>ok(null),3500)})])
    broken=missingShop919(res)
   }catch{}
  }
  if(broken||!verified()){
   const steam=steamProduct917(url),list=manual&&printed700({...m,type:"work"})?searches102(m,[]):searchOptions917(steam?{...m,steamAppId:steam}:m)
   const fallback=list.find(x=>store915(x.url)===store915(url))||list[0]
   if(!fallback){new Notice('Página de compra indisponível.');return}
   new Notice('Página indisponível. Abrindo a busca pela edição.')
   window.open(fallback.url,'_blank','noopener,noreferrer')
  }else window.open(url,'_blank','noopener,noreferrer')
 }finally{clearTimeout(timer);openingShop919.delete(url)}
}
function shopMenu917(core,file,m,flag,now=Date.now()){
 const profile=partnerScope240(core).full.has(file.path)?'partner':'me'
 const id=assetId820(file,m,core.settings),items=destinations917(core,profile,id,m,now)
 const doc=core.sync800?.curation900
 const live=flag&&flag.profile===profile&&flag.id===id&&curationTime900(doc?.generatedAt)<=now+300000&&selectionRows9819(core.sync800,profile).find(r=>r.id===id)
 const offers=live?unique915(m,verifiedOffers917(live,core,flag.view914,items,now,m,profile,flag.rare915)):[]
 const options=items.size?unique915(m,[...items.values()],offers):searchOptions917(m)
 return {offers,options}
}
async function menu639(a,core,file,m,curation900=null,focus=null){
 const rect=a.getBoundingClientRect(),pos={x:rect.left,y:rect.bottom}
 if(focus)return collectionMenu1021(core,focus.group,a,focus)
 const popup=(entries,search)=>shopPopup1021(pos,entries,search[0]?.[0])
 async function own(){
 if(a.disabled)return
 a.disabled=true
 try{
 await core.app.fileManager.processFrontMatter(file,data=>{
 if(data.type!=='work'||!data.wishlist)throw Error('A ficha mudou. Confira o acervo.')
 data.owned=true;data.wishlist=false
 })
 core.refresh();new Notice('Adicionado ao acervo · '+m.title)
 }catch(e){a.disabled=false;new Notice(e.message)}
 }
 if(a.getAttribute('aria-busy')==='true')return
 a.setAttribute('aria-busy','true')
 try{
  const {options,offers:currentOffers}=shopMenu917(core,file,m,curation900)
  const products=menuProducts102(core,file,m,currentOffers,options,focus,curation900)
  popup([['Marcar como Tenho','bookmark-check',own],...products.entries],products.search)
 }catch{new Notice('Confira os links de compra da ficha.')}
 finally{a.removeAttribute('aria-busy')}
}
function amazon634(host,m,compact,core,file){
 if(!wish25(m))return
 const a=host.createEl('button',{cls:'shop634'})
 a.type='button';quiet657(a,'Wishlist · '+titleCase252(m.title))
 a.setAttribute('aria-haspopup','menu')
 a.onclick=e=>{e.preventDefault();e.stopPropagation();menu639(a,core,file,m)}
 const tone=mediaTone213(m)
 a.style.setProperty('--ph-ink',tone?.[1]||'#b58af9')
 const make=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag)
 const bag=make('svg'),body=make('path'),handle=make('path')
 bag.setAttribute('viewBox','0 0 24 24');bag.setAttribute('aria-hidden','true')
 body.setAttribute('d','M4.5 8H19.5L21 19.5Q21.2 22 18.6 22H5.4Q2.8 22 3 19.5Z')
 handle.setAttribute('d','M8 11V6a4 4 0 0 1 8 0v5')
 bag.appendChild(body);bag.appendChild(handle);a.appendChild(bag)
 if(!compact)a.createEl('span',{text:'Comprar'})
}
function groupAccepts22(group,format,works){
 if(!format)return true
 if(group.m.format)return format124(group.m.format)===format124(format)
 const kinds=new Set()
 for(const x of works){
  const m=x.m||x
  if(m.type==='work'&&m.format&&(m.collection===group.f.path||extra22(m).some(a=>a.path===group.f.path)))kinds.add(format124(m.format))
 }
 return !kinds.size||kinds.size===1&&kinds.has(format124(format))
}
function groupsByTitle22(rows,title,fmt){
 const key=brWords(title)
 return key?rows.filter(x=>x.m.type==='collection'&&brWords(x.m.title||x.f.basename)===key&&groupAccepts22(x,fmt,rows)):[]
}
function countPub222(value){
 const n=String(value??'').trim()
 return /^\d{1,5}$/.test(n)&&+n>0&&+n<=10000?+n:0
}
function groups634(seed,hits){
 const map=new Map()
 for(const h of hits){
 const v=volume220(h.title),name=h.collection||v.collection||h.title
 const key=brWords(name)&&brWords(name)+'|'+format124(h.format||seed.format||'Livro')
 if(seed.format&&h.format&&format124(seed.format)!==format124(h.format))continue
 if(!key||!['Livro','Mangá','Quadrinho','Webtoon','Conto','Poesia'].includes(h.format||'Livro'))continue
 if(!map.has(key))map.set(key,{name,hits:[],max:0})
 const g=map.get(key)
 g.hits.push(h)
 g.max=Math.max(g.max,countPub222(v.volume),countPub222(h.volume),countPub222(h.latest222))
 if(!v.volume||+v.volume===1||!g.url)g.url=h.url||g.url
 }
 return [...map.values()].filter(g=>g.count||g.max||g.hits.some(h=>h.format==='Mangá')||brMatch(g.name,seed.title)).map(g=>{
 const first=k=>g.hits.find(h=>h[k])?.[k]||''
 const ongoing=g.hits.some(h=>h.publication222==='ongoing')
 const ended=g.hits.some(h=>h.publication222==='ended')
 const finals=new Set(g.hits.filter(h=>h.publication222==='ended').map(h=>countPub222(h.count634)).filter(Boolean))
 const final=!ongoing&&finals.size===1?[...finals][0]:0
 return {...g,publication222:ongoing&&ended?'':ongoing?'ongoing':ended?'ended':'',count:final>=g.max?final:0,author:first('author'),publisher:first('publisher'),format:seed.format||g.hits.find(h=>h.format==='Mangá')?.format||first('format')||'Livro'}
 }).sort((a,b)=>Number(brWords(b.name)===brWords(seed.title))-Number(brWords(a.name)===brWords(seed.title)))
}
async function enrich634(items,alive,progress,known=[]){
 for(const m of items)edition250(m)
 for(const m of items)if(!m.isbn&&brWords(m.collection)==='gleipnir'&&/kodansha/i.test(m.publisher||'')&&gleipnir634[+m.volume-1])Object.assign(m,kod634(+m.volume))
 const queue=items.filter(m=>!m.isbn&&['Livro','Quadrinho','Mangá','Webtoon','Poesia','Conto'].includes(m.format))

 const norm=s=>brWords(s||'').replace(/\b(editora|books)\b/g,'').replaceAll(' ','')
 async function resolve(){
 while(queue.length&&alive()){
 const m=queue.shift()
 progress()
 try{
 let hits=known.filter(h=>volume150(h.title).volume===m.volume&&isbnBR(h.isbn))
 if(!hits.length)hits=await search150(m,false,alive)
 const valid=hits.filter(b=>{
 const vol=volume150(b.title)
 return (!b.format||format124(b.format)===format124(m.format))&&vol.volume===m.volume&&brWords(vol.collection)===brWords(m.collection)&&isbnBR(b.isbn)&&
 (!m.publisher||norm(m.publisher)===norm(b.publisher))&&
 (!m.author||!b.author||norm(authorsOf(m.author)[0])===norm(authorsOf(b.author)[0]))&&
 (m.publisher||m.author&&b.author||/^978(85|65)/.test(isbnBR(b.isbn)))
 })
 if(valid.length!==1)continue
 const hit=valid[0],d=draft150(m,hit)
 if(!d.url){
 const byId=await search150({isbn:d.isbn,format:m.format},true,alive)
 d.url=byId.find(b=>isbnBR(b.isbn)===isbnBR(d.isbn)&&b.url)?.url||''
 }
 if(check150(d))Object.assign(d,{release:'',total:''})
 if(check150(d))d.url=''
 if(!check150(d))Object.assign(m,{author:d.author,publisher:d.publisher,isbn:isbnBR(d.isbn),url:d.url,total:d.total,release:d.release})
 }catch{}
 }
 }
 await Promise.all([resolve(),resolve()])
}
function wishlist621(h,core,f,m,name,total,src){
 const vault160=core.app.vault,title=x=>x.m.title||x.f.basename
 const rows=()=>members22(core.rows(),f?.path)
 const vs=f?rows():[],plan=inventory(m,vs)
 if(new Set([m.format,...vs.map(x=>x.m.format)].filter(Boolean)).size>1||!volumes22(m,vs)||!group25(m,vs)||!f||!plan.blank.length||plan.conflict||!vs.length)return
 h.addClass('wishHeader623')
 h.createEl('style',{text:`
 .ph-form-modal .wishHeader623 button.complete121 svg{width:15px;height:15px;stroke-width:1.7}
 .ph-form-modal .wishHeader623{display:flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:6px;padding-inline-end:36px;width:100%;box-sizing:border-box;container-type:inline-size}
 .ph-form-modal .wishHeader623 button.pd-control.complete121{
   display:inline-flex!important;align-items:center;justify-content:center;gap:5px;box-shadow:none!important;font-size:12px!important;flex:none;margin:0!important;height:28px!important;padding:3px 9px!important;border-radius:6px!important;
   border:1px solid #b58af970!important;background:#b58af912!important;color:var(--text-accent,#b58af9)!important;
   font-weight:500!important;line-height:1!important;box-sizing:border-box;white-space:nowrap;
   transition:background-color .14s,border-color .14s
 }
 .ph-form-modal .wishHeader623 button.complete121:first-of-type{margin-inline-start:5px!important}
 .ph-form-modal .wishHeader623 button.complete121:is(:hover,:focus-visible){border-color:#b58af9!important;background:#b58af926!important}
 .ph-form-modal .wishHeader623 button.complete121:active{background:#b58af93b!important}
 @container(max-width:370px){
 .ph-form-modal .wishHeader623 button.pd-control.complete121{width:31px!important;padding:0!important}
 .ph-form-modal .wishHeader623 button.complete121 span{display:none}
 } `})
 const x={f,m}
 const path=f.path,signature=()=>JSON.stringify(rows().map(w=>[w.f.path,w.m.volume,w.m.format,w.m.publisher,w.m.creator,w.m.owned]))
 const baseline=signature()
 const valid=()=>f.path===path&&name.value.trim()===(m.title||'').trim()&&+(total?.value||0)===publicationCount222(m,vs)&&baseline===signature()
 const fill=button(h,'',async()=>{
 if(fill.disabled||filling620.has(f))return
 fill.disabled=true;filling620.add(f)
 try{
 if(!valid()||await vault160.read(f)!==src)throw Error('Salve as alterações e reabra a coleção antes de completar a Wishlist.')
 const seed=collectionData658(m,vs.find(w=>w.m.owned)?.m||vs[0].m)
 if(!seed.format||vs.some(w=>w.m.format&&w.m.format!==seed.format))throw Error('Confira o formato dos volumes antes de completar a Wishlist.')
 const mari=['o intimo de mari','inside mari'].includes(brWords(title(x)))&&(!seed.publisher||brWords(seed.publisher).replaceAll(' ','').includes('newpop'))&&seed.format==='Mangá'

 const missing=plan.blank.slice(0,50)
 if(!await ask(core.app,'Completar Wishlist?','Adicionar os volumes '+ranges(missing)+' de '+title(x)+' à Wishlist? Vou buscar ISBNs e capas no catálogo e online. Sem edição segura, criarei uma ficha básica. As fichas existentes serão mantidas.'))return
 if(!valid()||!vault160.getAbstractFileByPath(x.f.path))throw Error('Confira o nome da coleção.')
 const items=missing.map(n=>{
 const isbn=mari?({2:'9788583626220',3:'9788583626237',4:'9788583626176',5:'9788583626183'})[n]:''
 const url=isbn?'https://www.newpop.com.br/wp-content/uploads/'+(n<4?'2024/04':n===4?'2026/06':'2026/09')+'/NewPOP_Intimo_Mari_0'+n+'.jpg':''
 return {title:title(x)+' Vol. '+n,volume:String(n),target22:path,collection:title(x),format:mari?'Mangá':seed.format,author:mari?'Shuzo Oshimi':seed.creator||'',publisher:mari?'NewPOP':seed.publisher||'',isbn:isbn||'',url,total:isbn?'192':'',acervo:'Wishlist',status:states[2]}
 })
 const alive=()=>fill.isConnected&&!!vault160.getAbstractFileByPath(x.f.path)
 await enrich634(items,alive,()=>caption.setText('Buscando…'))
 if(!alive()||!valid()||await vault160.read(f)!==src||brWords(core.meta(x.f).title)!==brWords(title(x)))throw Error('A coleção mudou. Reabra a ficha.')
 const result=await commit150(core,items,true,()=>caption.setText('Adicionando…'),m.partner240===true)
 fill.remove()
 new Notice(result+' · '+items.filter(m=>m.isbn).length+' com ISBN localizado · '+items.filter(m=>!m.url).length+' sem link de capa.',8000)

 }catch(e){new Notice(e.message)}finally{filling620.delete(f);fill.disabled=false;caption.setText(idle)}
 })
 quiet657(fill,'Completar Wishlist · '+ranges(plan.blank.slice(0,50)))
 fill.addClass('complete121')
 setIcon(fill,'wand-sparkles')
 const idle='Completar Wishlist',caption=fill.createEl('span',{text:idle})
}
function editorLayout658(modal){
 modal.modalEl.addClass('ph-work154')
 const c=modal.contentEl
 c.createEl('style',{text:`
 .modal.ph-form-modal.ph-work154{width:min(960px,96vw)!important}
 .ph-work154 .ph-fields> :is(.ph-main154,.ph-side154){display:grid;gap:11px;min-width:0;grid-template-columns:minmax(0,1fr);align-content:start}
 .ph-work154 .ph-fields :is(label,.ph-line,.ph-identifiers330)[hidden]{display:none!important}
 .ph-work154 .ph-fields .ph-main154.productForm572{grid-template-rows:none!important;grid-auto-rows:auto;align-content:start}
 .ph-work154 .ph-fields .ph-main154.productForm572 textarea{min-height:116px!important}

 @container(min-width:740px){
 .ph-work154 .ph-form .ph-fields input::placeholder{font-size:12px}
 .modal.ph-work154 .ph-form .ph-fields label select{height:34px!important;min-height:34px!important;max-height:34px!important;border-radius:6px!important;padding-block:0!important}
 .ph-work154 .ph-form .ph-side154 .v-cover label input{height:34px!important}
 .ph-work154 .ph-form .ph-fields{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:20px;align-items:stretch}
 .ph-work154 .ph-fields>.ph-side154{border-inline-start:1px solid var(--line);padding-inline-start:20px}
 .ph-work154 .ph-side154>.ph-pair{grid-template-columns:minmax(0,1fr);gap:11px}
 .ph-work154 .ph-side154 .v-cover{gap:9px}
 .ph-work154 .ph-side154 .v-cover>img:not([hidden]){width:24%}
 .ph-work154 .ph-main154>.ph-rating{align-items:start}
 .ph-work154 .ph-main154 .ph-choice{align-items:center;min-height:34px}
 .ph-work154 .ph-fields>.ph-main154{grid-template-rows:auto auto auto 1fr}
 .ph-work154 .ph-fields>.ph-main154:has(>.ph-pair){grid-template-rows:auto auto auto auto 1fr}
 .ph-work154 .ph-main154>.ph-wide{align-items:stretch}
 .ph-work154 .ph-main154>.ph-wide label{grid-template-rows:auto 1fr}
 .ph-work154 .ph-main154>.ph-wide textarea{height:100%!important;min-height:78px}
 }

 .ph-work154 .ph-fields>.ph-main154.entity658{grid-template-rows:auto auto minmax(106px,1fr)}
 .ph-work154 .ph-fields>.ph-main154.entity658.collectionEditor272[data-publication272="ongoing"]{grid-template-rows:auto auto auto minmax(106px,1fr)}
 .ph-work154 .ph-fields>.ph-main154.entity658.collectionEditor272.hasThemes30{grid-template-rows:auto auto auto minmax(106px,1fr)}
 .ph-work154 .ph-fields>.ph-main154.entity658.collectionEditor272.hasThemes30[data-publication272="ongoing"]{grid-template-rows:auto auto auto auto minmax(106px,1fr)}
 .ph-work154 .ph-fields>.ph-main154.entity658.collectionEditor272>.forecast272{align-self:start;align-items:start}
 .ph-work154 .entity658 .ph-rating{grid-template-columns:1fr}
 .ph-work154 .entity658 .summary658,.ph-work154 .entity658 .summary658 label{align-items:stretch;min-height:0}
 .ph-work154 .entity658 .summary658 label{grid-template-rows:auto minmax(0,1fr)}
 .ph-work154 .entity658 .summary658 textarea{height:100%!important;min-height:106px!important}
 .ph-work154 .ph-side154 .v-actions.artTools520 button.pd-control span:not(.ph-icon){display:none!important}
 `})
}
function collectionData658(m,base={}){
 return {...base,creator:m.creator||base.creator,format:m.format||base.format,publisher:m.publisher||base.publisher}
}
function diary176(modal,title,day,body,k,edit=false){
 if(!edit)modal.titleEl.setText('Nova Entrada')
 const top=title.parentElement.parentElement,paper=body.parentElement.parentElement
 const tabs=top.createDiv()
 top.prepend(tabs)
 top.style.cssText='display:flex!important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px'
 tabs.style.cssText='display:flex;gap:5px;align-items:center'
 compactDay1042(day)
 writingPaper1042(title,body,{edit})
 const initial=['idea','ideia'].includes(k)?'idea':'thought'
 let type
 const buttons=[]
 function choose(v){
 type=edit?initial:['idea','ideia'].includes(v)?'idea':'thought'
 paper.style.setProperty('--wash176',type==='idea'?'#e4b65f0f':'#f08bb410')
 body.placeholder=type==='idea'?'Que ideia você quer guardar?':'O que ficou na sua cabeça hoje?'
 for(const [b,t,color] of buttons){
 const on=t===type
 b.setAttribute('aria-pressed',String(on))
 b.style.cssText='display:inline-flex;align-items:center;gap:6px;height:34px!important;--icon-size:15px;color:'+(on?color:'var(--text-muted)')+'!important;border-color:'+(on?color+'77':'transparent')+'!important;background:'+(on?color+'18':'transparent')+'!important'+(edit?';opacity:1!important;cursor:default!important':'')
 }
 }
 for(const [t,icon,color] of [['thought','pen-tool','#ee88b3'],['idea','lightbulb','#e4b65f']]){
 if(edit&&t!==initial)continue
 const b=button(tabs,labelType[t],()=>choose(t)),i=b.createSpan()
 if(edit)b.disabled=true
 setIcon(i,icon);b.prepend(i);buttons.push([b,t,color])
 }
 choose(k)
 return {get value(){return type},set value(v){choose(v)}}
}
function compactDay1042(day){
 day.parentElement.style.cssText='width:auto!important;max-width:100%;margin-left:auto'
 day.parentElement.firstElementChild.style.display='none'
 quietField657(day,'Data')
}
function writingPaper1042(title,body,{edit=false,wash,placeholder,label='Texto',focus=true}={}){
 const paper=body.parentElement.parentElement
 paper.addClass('ph-diary-paper')
 paper.prepend(title.parentElement)
 for(const [field,name] of [[title,'Título Opcional'],[body,label]]){
  field.parentElement.firstElementChild.style.display='none'
  quietField657(field,name)
 }
 title.placeholder='Título Opcional'
 paper.style.cssText='display:flex!important;flex-direction:column;align-items:stretch;gap:6px;padding:12px 14px 8px;border:1px solid var(--background-modifier-border);border-radius:10px;background:linear-gradient(145deg,var(--wash176),transparent 60%)'
 const flat='background:transparent!important;box-shadow:none!important;border:0!important;padding:0!important;width:100%!important;'
 title.style.cssText=flat+'font-size:'+(edit?'16px':'18px')+'!important;font-weight:600;height:32px!important'
 body.style.cssText=flat+'font-size:'+(edit?'14px':'16px')+'!important;line-height:'+(edit?'1.5':'1.65')+'!important;height:clamp(130px,27vh,300px)!important;min-height:110px!important;resize:vertical'
 if(wash)paper.style.setProperty('--wash176',wash)
 if(placeholder)body.placeholder=placeholder
 const count=paper.createEl('small',{cls:'ph-diary-count'})
 count.style.cssText='align-self:flex-end;color:var(--text-muted);font-size:12px'
 function update(){const n=(body.value.match(/\S+/g)||[]).length;count.setText(n+(n===1?' palavra':' palavras'))}
 body.addEventListener('input',update)
 queueMicrotask(()=>{update();if(focus&&body.isConnected)body.focus()})
}
// O conjunto completo continua disponível para o diagnóstico e para validar gravações.
function partnerScope240(core,source=core.rows()){
 const include=core.settings?.includePartner240===true
 const owns=identities240(source),full=new Set()
 const groups=new Set(),works=new Set()
 for(const {f,m} of source){
  if(m.type==='collection')groups.add(f.path)
  if(m.type==='work')works.add(f.path)
  if(owns(m))full.add(f.path)
 }
 for(const {f,m} of source)if(m.work&&works.has(m.work)){
  if(full.has(m.work))full.add(f.path)
  else full.delete(f.path)
 }
 const rows=include||!full.size?source:source.filter(x=>!full.has(x.f.path))
 return {source,rows,full,include,groups,works}
}
function visible240(core,rows){return partnerScope240(core,rows).rows}
function people240(scope,records,index,works){
 const everybody=people177(records,works,index)
 const hiddenAuthors=new Set(),states=new Map(),people=new Map(everybody)
 if(scope.full.size){
  for(const x of scope.source)if(x.m.type==='work'&&scope.full.has(x.f.path))
   for(const n of authorsOf(x.m.creator))states.set(index.key(n),'full')
  for(const x of works)if(!scope.full.has(x.f.path))
   for(const n of authorsOf(x.m.creator))if(states.has(index.key(n)))states.set(index.key(n),'mixed')
  if(!scope.include)for(const [key,state] of states)if(state==='full')people.delete(key)
  if(!scope.include)for(const r of records)if(states.get(index.key(r.m.title))==='full')hiddenAuthors.add(r.f.path)
 }
 return {people,hiddenAuthors,states,everybody}
}
function partnerPaint240(b,on){
 b.setAttribute('aria-pressed',String(!!on))
 b.style.setProperty('--ph-ink','#ef80ad')
}
function partnerButton240(host,on,label,fn,cls=''){
 const b=button(host,'',async e=>{
  e?.preventDefault();e?.stopPropagation()
  if(b.disabled||b.busy240)return
  const next=b.getAttribute('aria-pressed')!=='true'
  b.busy240=true
  partnerPaint240(b,next)
  try{
   if(await fn(next,b)===false)partnerPaint240(b,!next)
  }catch(err){partnerPaint240(b,!next);new Notice(err.message||'Não foi possível salvar a marcação.')}
  finally{b.busy240=false}
 })
 b.addClass('ph-action');b.addClass('partner-btn240')
 if(cls)b.addClass(cls)
 const h=b.createEl('span',{cls:'ph-icon'});setIcon(h,'heart');h.setAttribute('aria-hidden','true')
 quiet657(b,label);partnerPaint240(b,on)
 return b
}
function partnerBadge240(host,kind){
 if(!kind)return
 const h=host.createEl('span',{cls:'partner-mark240'})
 h.classList.toggle('mixed240',kind==='mixed')
 setIcon(h,'heart');h.setAttribute('role','img')
 quiet657(h,kind==='mixed'?'Também tem obras dela':'Da minha namorada')
 return h
}
async function partnerSwitch240(core,on,panel){
 if(core.busyPartner240)return false
 const prior=core.settings.includePartner240===true
 if(prior===on)return true
 core.busyPartner240=true
 core.settings.includePartner240=on
 try{
  if(await core.save()===false){core.settings.includePartner240=prior;return false}
  if(panel&&core.panels.has(panel))core.draw(panel)
  for(const p of core.panels)if(p!==panel)core.queue24(p)
  return true
 }finally{core.busyPartner240=false}
}
async function partnerCreated240(core){
 if(core.settings.includePartner240!==true)await partnerSwitch240(core,true)
}
function partnerLink240(core,scope,x,bar,p){
 const {m,f}=x,own=m.partner240===true
 const inherited=m.type==='work'?paths222(m).some(g=>scope.groups.has(g)):scope.works.has(m.work)
 if(inherited){
  if(scope.full.has(f.path))partnerBadge240(bar,'full')
  return
 }
 partnerButton240(bar,own,'Da minha namorada',async on=>{
  const path=f.path
  await core.app.fileManager.processFrontMatter(f,a=>{
   if(path!==f.path||!a.type||!!a.partner240!==own||stamp22(m)!==stamp22(a)||m.work!==a.work)throw Error('A ficha mudou. Reabra para marcar.')
   if(on)a.partner240=true
   else delete a.partner240
  })
  if(on)await partnerCreated240(core)
  core.refresh()
 },'partner-card240')
}

// Keep the same scope, scoring model and author aliases as Recomendado.
// This work is deferred until the user actually asks for the forecast.
function forecast510(core,scope,works,groups,x){
 const idx=authors177(files177(core))
 const fav=k=>!!core.settings.stars12?.some(([path,kind])=>kind==='ph-author'&&(path==='@autor/'+k||path.startsWith('@autor/')&&idx.key(path.slice(7))===k))
 const taste=tasteProfile400(works,groups,{durationWorks:scope.source.filter(y=>y.m.type==='work'),keyOf:idx.key,favoriteAuthorOf:fav,...predictionSettings400(core.settings),today:date()})
 return affinityDetails400(core,x,purchaseAffinity1001(x,taste.evaluate(x)))
}
function deferredPaths510(settings,kind,path){
 return queuePrefs291(settings,kind).deferred.filter(i=>i.path===path||kind==='launch'&&i.path.startsWith(path+'#ph-launch:')).map(i=>i.path)
}
async function setFocus510(core,path){
 if(core.focusBusy510)return
 const previous=core.settings.focus9
 core.focusBusy510=true
 try{
  if(path)core.settings.focus9=path
  else delete core.settings.focus9
  if(await core.save()===false)throw Error('Não foi possível salvar o foco.')
 }catch(e){
  if(previous===undefined)delete core.settings.focus9
  else core.settings.focus9=previous
  throw e
 }finally{core.focusBusy510=false}
 for(const panel of core.panels||[])panel.focus=path||''
 core.refresh()
}
function glyph520(b,key){
 const mark=b.createSpan({cls:'glyph520'})
 mark.setAttribute('aria-hidden','true');setIcon(mark,key);b.prepend(mark)
}
function actions510(editor,form,work,dirty,tags){
 const {file:f,core}=editor,app=core.app
 const host=form.parentElement.createDiv({cls:'actions510'})
 form.before(host)
 const nav=host.createDiv({cls:'switch520'})
 const ficha=button(nav,'Ficha',()=>paint(false))
 // Os rascunhos de versões anteriores ainda podem ser revisados antes de salvar.
 const inline=!work||!f||!!tags.read()
 const tagTab=inline?button(nav,'Tags',()=>paint('tags')):null
 const trigger=f?button(nav,work?'Ações da Obra':'Ações da Coleção',()=>paint(true)):null
 glyph520(ficha,'file-text');if(tagTab)glyph520(tagTab,'tags')
 if(trigger)glyph520(trigger,'sliders-horizontal')
 nav.classList.toggle('newEntry811',!trigger)
 const tagPanel=inline?host.createDiv({cls:'tagPanel811'}):null
 const grid=host.createDiv({cls:'actionList510'})
 const paint=open=>{
  const tagging=open==='tags',actions=open===true
  ficha.setAttribute('aria-pressed',String(!open));tagTab?.setAttribute('aria-pressed',String(tagging))
  trigger?.setAttribute('aria-pressed',String(actions));trigger?.setAttribute('aria-expanded',String(actions))
  grid.empty();grid.hidden=!actions
  if(tagPanel)tagPanel.hidden=!tagging
  form.classList.toggle('closed520',!!open);host.classList.toggle('open520',!!open)
  if(tagging)tags.open(tagPanel)
  if(!actions)return
  const scope=partnerScope240(core),x=scope.rows.find(y=>y.f.path===f.path)
  if(!x||x.m.type!==(work?'work':'collection')){grid.createEl('small',{text:'Confira a ficha e o perfil ativo.'});return}
  const m=x.m,works=scope.rows.filter(y=>y.m.type==='work').map(y=>{
   if(!series(y.m.format))return y
   const status=effectiveSeriesStatus320(y.m)
   return status===y.m.status?y:{...y,m:{...y.m,status,storedStatus320:y.m.status}}
  }),groups=scope.rows.filter(y=>y.m.type==='collection')
  const run=(name,fn,leave=false)=>{
   const b=button(grid,titleCase252(name).replace(' Como Foco',' como Foco'),async()=>{
    if(b.disabled)return
    b.disabled=true
    try{
     if(leave){
      if(dirty())throw Error('Salve ou descarte as alterações antes de abrir outra edição.')
      if(await app.vault.read(f)!==editor.original)throw Error('A ficha mudou. Reabra o editor.')
      if(!editor.modalEl.isConnected||dirty())return
      editor.close()
     }
     await fn()
    }catch(err){new Notice(err.message||'Não foi possível abrir esta ação.')}
    finally{b.disabled=false}
   })
   const keys={'Corrigir metadados':'wand-2','Publicação e consumo':'calendar','Adicionar da Estante':'library','Organizar obras':'list-ordered','Editar em lote':'layers','Temas da coleção':'tags','Dados pessoais e datas':'calendar','Detalhes da afinidade':'sparkles','Duração audiovisual':'clock','Avaliar episódios':'star','Avaliar temporadas':'star','Adicionar temporada':'plus','Editar temporada':'pencil','Buscar temporadas e episódios':'refresh-cw','Registrar progresso':'list-plus'}
   glyph520(b,keys[name]||(/favoritos/.test(name)?'heart':/resenha/.test(name)?'feather':/foco/.test(name)?'focus':'rotate-ccw'))
  }
  if(dirty())grid.createEl('small',{text:'As ações usam a ficha salva. Volte a Ficha para salvar suas alterações.'})
  const fav=()=>core.settings.stars12?.some(([path,k])=>path===f.path&&k===m.type)
  run(fav()?'Remover dos favoritos':'Adicionar aos favoritos',async()=>{
   const prior=core.settings.stars12
   core.settings.stars12=fav()?prior.filter(([path,k])=>path!==f.path||k!==m.type):[...(prior||[]),[f.path,m.type]]
   try{if(await core.save()===false)throw Error('Não foi possível salvar os favoritos.')}
   catch(err){core.settings.stars12=prior;throw err}
   core.refresh();paint(true)
  })
  if(!m.phExample161)run('Corrigir metadados',()=>target261(core,'',x),true)
  if(!work){
   const items=members22(works,f.path),avg=average624(items)
   if(avg)grid.createEl('small',{text:avg.label})
   run('Publicação e consumo',()=>publicationPanel261(app,m,items))
   run('Adicionar da Estante',()=>manage22(core,x),true)
   if(items.length){
    run('Organizar obras',()=>manage22(core,x,true),true)
    run('Editar em lote',()=>personalBatch280(core,x),true)
    run('Temas da coleção',()=>batchThemes30(core,x,items,()=>core.refresh()),true)
   }
   return
  }
  if(!m.phExample161)run('Dados pessoais e datas',()=>personalBatch280(core,null,x),true)
 if(!product570(m.format))run('Detalhes da afinidade',()=>forecast510(core,scope,works,groups,works.find(y=>y.f.path===f.path)))
  if(series(m.format)){
   run('Duração audiovisual',()=>durationDialog440(app,m))
   run('Avaliar episódios',()=>rateEpisode530(core,f,m),true)
   run('Avaliar temporadas',()=>rateSeasons230(core,f,m),true)
   run('Adicionar temporada',()=>editSeason20(core,f),true)
   if(!m.phExample161)run('Buscar temporadas e episódios',()=>refreshSeasons521(core,f),true)
   const seasons=seasonStats174(m).rows
   if(seasons.length){
    const seasonPick=grid.createDiv({cls:'seasonPick520'})
    const pick=seasonPick.createEl('select')
    quietField657(pick,'Temporada a Editar')
    pick.style.cssText='width:100%;min-width:0;min-height:34px'
    for(const row of seasons)pick.createEl('option',{value:String(row.id),text:'Temporada '+row.id})
    pick.value=String(seasons.find(row=>row.id===+m.season)?.id||seasons[0].id)
    run('Editar temporada',()=>editSeason20(core,f,+pick.value),true)
    seasonPick.appendChild(grid.lastElementChild)
   }
  }
 if(!product570(m.format))if(!future261(groups.find(g=>g.f.path===m.collection)?.m,m,date()))run('Registrar progresso',()=>openProgress200(core,f,m),true)
  run(m.review?'Editar resenha':'Escrever resenha',()=>new Review(core,f).open(),true)
  const focused=core.settings.focus9===f.path
 if(!product570(m.format))run(focused?'Voltar ao foco automático':'Definir como foco',async()=>{
   await setFocus510(core,focused?'':f.path);paint(true)
  })
  for(const kind of homeKinds291){
   const paths=deferredPaths510(core.settings,kind,f.path)
   if(paths.length)run('Reativar em '+homeLabels291[kind]+(paths.length>1?' ('+paths.length+')':''),async()=>{
    if(await updateHome291(core,kind,p=>({...p,deferred:p.deferred.filter(i=>!paths.includes(i.path))}),()=>core.refresh()))paint(true)
   })
  }
 }
 if(inline)tags.bind(available=>{
  nav.classList.toggle('hasTags811',available)
  tagTab.hidden=!available
  host.hidden=!available&&!trigger
  if(!available&&!tagPanel.hidden)paint(false)
 })
 paint(false)
}
// O Sync aceita caminhos com ou sem .md e wikilinks com apelido.
// A exclusão é explícita no editor. Renomear uma pasta preserva os sufixos.
function workLinkMapper980(from,to){
 const old=from.normalize('NFC'),stem=old.endsWith('.md')?old.slice(0,-3):null
 return value=>{
  if(typeof value!=='string'||!value)return value
  const wiki=value.startsWith('[[')&&value.endsWith(']]')
  const raw=wiki?value.slice(2,-2):value,alias=raw.indexOf('|')
  const path=(alias<0?raw:raw.slice(0,alias)).normalize('NFC')
  const short=path===stem
  if(!short&&path!==old&&!path.startsWith(old+'/'))return value
  if(to==null)return undefined
  const next=short?to.replace(/\.md$/,''):to+path.slice(old.length)
  return (wiki?'[[':'')+next+(alias<0?'':raw.slice(alias))+(wiki?']]':'')
 }
}
function workLinkChanges980(m,remap){
 let changes
 for(const key of ['work','coverMember273','baseGame','relatedSeries']){
  if(!m[key])continue
  const next=remap(m[key])
  if(next!==m[key])(changes??={})[key]=next
 }
 const links=m.expansions
 if(Array.isArray(links)&&links.some(link=>remap(link)!==link)){
  const next=links.map(remap).filter(link=>link!==undefined)
  changes??={}
  changes.expansions=next.length?next:undefined
 }
 return changes
}
function writeWorkLinks980(m,changes){
 for(const [key,value] of Object.entries(changes)){
  if(value===undefined)delete m[key]
  else m[key]=value
 }
}
function detachWork980(a,expected,remap,wasHers){
 const changes=workLinkChanges980(expected,remap)
 const current=workLinkChanges980(a,remap)
 if(!changes||!current||Object.keys(current).some(key=>!(key in changes)))throw Error('Vínculo alterado. Reabra o editor.')
 if('work' in changes){
  changes.eventId=undefined
  if(wasHers&&a.partner240==null)changes.partner240=true
 }
 const keys=Object.keys(changes)
 const matches=(left,right)=>keys.every(key=>JSON.stringify(left[key])===JSON.stringify(right[key]))
 if(!matches(a,expected))throw Error('Vínculo alterado. Reabra o editor.')
 const before=Object.fromEntries(keys.map(key=>[key,a[key]]))
 writeWorkLinks980(a,changes)
 return b=>{
  if(!matches(b,changes))throw Error('Vínculo alterado.')
  writeWorkLinks980(b,before)
 }
}
class Entry extends Modal{
 constructor(core,kind,file,parent,record=null){super(core.app);Object.assign(this,{core,kind,file,parent,record})}
 async onOpen(){
 const {contentEl:c,kind:k,file:f,parent,record}=this,core=this.core,v=this.app.vault;
 const painted9818=f&&(k==='obra'||k==='work')?startOpening9818(this,'editor'):null
 this.modalEl?.addClass('ph-form-modal');c.addClass('ph-form');writing(this);
 const quick=k==='quick',work=quick||k==='obra'||k==='work',log=k==='log',edit=!!f&&(!log||!!record);
 const noun=labelType[k],fem=['Obra','Coleção','Ideia','Citação','Anotação'].includes(noun);
 this.titleEl.setText(quick?"Registro Rápido":(edit?'Editar ':fem?'Nova ':'Novo ')+noun);
 try{
 const src=f?await v.read(f):'',doc=f?splitDoc(src):null,m=doc?.m||this.seed1516||{};const previous671=m.title||m.titulo||f?.basename,originalCreator666=m.creator;this.original=src;this.base=signature(src);
 if(f&&(log||work))migrateRatings230(m)
 if(m.work700&&(!index700(core.rows()).by.has(f.path)||log&&!m.hub700))throw Error('Confira o vínculo de edições ou registre pela obra principal.')
 if(k==="log"&&record&&!history(doc.body).some(x=>x.index===record.index&&x.date===record.date&&x.status===record.status&&record.raw===x.raw&&x.repeat===record.repeat))throw Error('O histórico mudou. Reabra o registro.');
 const form=c.createDiv({cls:'ph-fields'}),row=layout=>form.createDiv({cls:'ph-line ph-'+layout});
 let announcedInput261,expectedInput261,publication222,diaryType176,collectionMode209,language,time,total,pos,pin,what,title,author,format,group,volume,summary,url,day,state,score,cover,body,repeat,owned=quick||!!m.owned,wish=!!m.wishlist;let locked=false,refreshPreview=()=>{},redrawChoices=()=>{},isbn,productInput570,issn,isbnUnavailable,paintIdentifiers330=()=>{},refreshFormat342=()=>{},release,publisher;
 let season,goal,linkField,linked=[],source,parentDoc,seasonMap={...m.seasons};let platform15;
 let only222=false,reset222,options222
 let log700,editionFields700
 let picker21,auto21={value:m.animeAuto21?'1':''}
 const selectedScreen21=item=>{
  if(!picker21||!screen21(format.value)||!item.title||![item.title,item.original,...(item.names33||[])].some(t=>t&&words1710(t)===words1710(title.value)))return
  if(screenEvidence21(item))auto21.value='1'
  else if(words1710(item.title)!==words1710(previous671||''))auto21.value=''
  picker21.refresh21()
 }
 let gameTitle202=previous671,gameId202=steamId202(m.steamAppId)
 const appFor202=t=>format.value==='Jogo'&&gameKey202(t)===gameKey202(gameTitle202)?gameId202:''
 const selectedGame202=item=>{
  if(format.value!=='Jogo'||!steamId202(item.steamAppId)||gameKey202(item.title)!==gameKey202(title.value))return
  gameTitle202=title.value;gameId202=steamId202(item.steamAppId)
  if(platform15&&!platform15.value&&!m.platform)platform15.value='Steam'
 }
 const addPlatform=()=>{
 const select=format,change=select.onchange
 let legacy=false
 function restoreGame(platform){
 if(platforms15.includes(platform)){select.value=platform;return}
 if(!legacy){if(!Array.from(select.options).some(o=>o.value==='Jogo'))select.createEl('option',{value:'Jogo',text:'Jogo · A Definir'});legacy=true}
 select.value='Jogo'
 }
 if(m.format==='Jogo')restoreGame(m.platform)
 platform15={get value(){return platforms15.includes(select.value)?select.value:''},
 set value(v){if(format.value==='Jogo')restoreGame(v)}}
 format={element:select,get value(){return platform15.value?'Jogo':select.value},
 set value(v){if(v==='Jogo')restoreGame(m.platform);else select.value=v},
 onchange:change}
 select.onchange=()=>change?.()
 if(m.format==='Jogo')change?.()
 };
 const makeGoal=(host)=>formField(host,'Objetivo',m.platinum?'yes':'no',[['no','Zerar'],['yes','Platinar 100%']]);

 const dayField=(r,d)=>{const x=formField(r,'Data',d||date(),null,'date');return x};
 if(log){

 this.titleEl.setText((edit?'Editar Registro':'Registrar')+' · '+titleCase252(m.title||f.basename));
 const r=row('moment');day=dayField(r,record?.date);time=formField(r,'Hora',record?historyTime835(record.data.time):clock(),null,'time');
 state=formField(r,'Situação',normalize(record?.status||m.status||states[2],m.format),choices(m.format));
 if(platinumLog921(m,record)){
 const option=Array.from(state.options).find(o=>o.value===states[1])
 if(option)option.textContent='Platina'
 if(record)state.disabled=true
 }
 const u=game(m.format)&&!m.platinum&&!platinumEvent921(record)&&!(record?record.data.u==="%":m.position!=null)?"":unit(m.format);
 if(u){
 const line=row('measure');
 if(series(m.format)){line.addClass('p7-season');season=numeric(line,'Temporada',record?.data.season||m.season||1,1)}

 pos=numeric(line,({Páginas:'Página',Episódios:'Episódio',Faixas:'Faixa',Capítulos:'Capítulo',Partes:'Parte'})[u]||((m.platinum||platinumEvent921(record))&&game(m.format)?'Platina (%)':'Progresso (%)'),record?record.data.n:m.position);
 if(u!=='%')total=numeric(line,'Total de '+u,record?.data.total??m.total,1);
 const preview=line.createDiv({cls:'ph-preview'});
 const update=()=>{preview.empty();const n=+pos.value,t=total?+total.value:100;
 if(t>0&&pos.value!==''&&n>=0&&n<=t){
arc(preview,n,t);
if(locked)return;if(u==='%'&&n>0&&n<100&&state.value===states[2])state.value=states[0];if(u!=='%'){if(n===t&&!season)state.value=states[1];else if(n>0||state.value===states[1])state.value=states[0]}else if(n===100)state.value=states[1]
 }};refreshPreview=update;state.onchange=()=>locked=true;
 pos.oninput=total?total.oninput=update:update;
 if(pos.value!==''){const prev=state.value;update();state.value=prev}
 if(m.hub700&&u==='Páginas'){
  const oldState=state.value
  log700=logFields700(core,m,form,record,this.preferred700,doc.body,pos,total)
  state.value=oldState
 }
 if(season)season.oninput=()=>{
 const prev=history(doc.body).sort(order).find(e=>(e.data.season||1)===+season.value&&e.data.n!=null);
 pos.value=prev?.data.n??'';total.value=seasonMap[season.value]??prev?.data.total??'';if(!locked)state.value=states[0];update()
 }

 }
 if(season&&this.target174&&!record){season.value=this.target174;season.oninput()}
 const logPaper=row('wide')
 const label12=formField(logPaper,'Título Opcional',autoEp530(record?.data)&&!record?.data.episode530?'':record?.data.heading||'');label12.maxLength=150;
 body=formField(logPaper,'Comentário',record?.text||'',null,'textarea');body.heading12=label12
 writingPaper1042(label12,body,{edit,wash:'#b58af910',label:'Comentário',placeholder:'Comentário opcional',focus:false})
 repeat=!!record?.repeat;pin=!!record?.data.pin;






 }else if(work){
 const a=row('twoone');title=formField(a,'Título',m.title||f?.basename||this.prefill156);format=formField(a,'Formato',m.format||(quick?'Filme':'Livro'),media);
 const b=row('vol');author=formField(b,labels32(format.value)[0],authorsOf(m.creator).join('; '));
 const options22=core.rows(),groupRows21=options22.filter(x=>x.m.type==='collection'),groups=groupRows21.map(x=>{
  const label=displayTitle252(x)
  if(!groupRows21.some(y=>x!==y&&brWords(y.m.title||y.f.basename)===brWords(label)))return [x.f.path,label]
  const kind=x.m.format||[...new Set(members22(options22,x.f.path).map(v=>v.m.format).filter(Boolean))].join(' / ')
  const both=groupRows21.some(y=>brWords(y.m.title||y.f.basename)===brWords(label)&&!!y.m.partner240!==!!x.m.partner240)
  return [x.f.path,label+' · '+(kind||x.f.basename)+(both?(x.m.partner240?' · dela':' · minha'):'')]
 });
 if(m.collection&&!groups.some(x=>x[0]===m.collection))groups.push([m.collection,m.collection.split('/').pop().replace(/\.md$/,'')]);
 group=formField(b,'Coleção',parent?.path||m.collection||'',[['','Avulso'],...groups]);
 volume=formField(b,'Volume',m.volume);
 options222=options22
 const prior222=m.collection||'',order222=m.volume||''
 let keep222
 if(f&&extra22(m).length&&prior222){
  const heading222=group.parentElement.firstElementChild
  heading222.empty()
  heading222.createEl('span',{text:'Coleção'})
  keep222=button(heading222,'Manter Só Aqui',e=>{
   e.preventDefault();only222=!only222
   keep222.setAttribute('aria-pressed',String(only222));keep222.classList.toggle('ph-selected',only222)
  })
  keep222.addClass('keep222')
  keep222.style.cssText='margin-left:4px!important;padding:1px 4px!important;height:auto!important;min-height:0!important;font-size:11px!important;white-space:normal!important'
  keep222.setAttribute('aria-pressed','false')
 }
 const pick222=()=>{
  only222=false
  if(keep222){
   keep222.style.setProperty('display',group.value===prior222?'inline-flex':'none','important')
   keep222.classList.remove('ph-selected')
   keep222.setAttribute('aria-pressed','false')
  }
  if(!f)return
  const ref=extra22(m).find(a=>a.path===group.value)
  volume.value=group.value===prior222?order222:ref?ref.volume||'':!group.value?m.priorVolume22||'':volumes22({format:format.value},[])?order222:''
  if(group.value&&group.value!==prior222&&!ref&&volume.value&&members22(options222,group.value).some(x=>String(x.m.volume||'')===volume.value))volume.value=''
 }
 group.addEventListener('change',pick222)
 reset222=()=>{
  if(groupOwner240.has(prior222)){
   group.value=''
   partnerValue240=groupOwner240.get(prior222)
   paintPartner240()
  }
  group.value=prior222;group.dispatchEvent(new Event('change',{bubbles:true}));this.persist?.()}
const q=row('pair');if(!f){day=dayField(q,quick?this.quickDay677:null);state=formField(q,'Situação',quick?states[1]:states[2],stateOrder125)}
 let configUnit342,configGame342=false
 const config=()=>{
 applyLabels32(format.value,author,publisher)
 if(state&&day){const physical=product570(format.value);for(const field of [day,state])field.parentElement.hidden=physical;if(physical)state.value=states[2]}
 volume.parentElement.firstElementChild.setText(!volumes22({format:format.value},[])?'Ordem':'Volume')
 author.placeholder=labels32(format.value)[0]
 const u=unit(format.value),prevTotal=total?.value,prevGoal=goal?.value,sameUnit=configUnit342===u
 if(total)total.parentElement.remove();total=null;
 if(goal)goal.parentElement.remove();goal=game(format.value)?makeGoal(q):null;
 if(goal&&configGame342&&prevGoal!=null)goal.value=prevGoal
 if(u&&u!=='%')total=numeric(q,series(format.value)?'Eps. da Temporada':'Total de '+u,sameUnit&&prevTotal!=null?prevTotal:unit(m.format)===u?m.total:null,1);
 configUnit342=u;configGame342=!!goal
 if(state){const old=(collect(format.value)&&wish&&state.value===states[0])?states[2]:normalize(state.value,format.value);state.empty();for(const x of choices(format.value)){const [value,text]=Array.isArray(x)?x:[x,present(x)];state.createEl('option',{value,text})}state.value=old}
 q.hidden=!q.childElementCount||!f&&format.value==='Figures';if(f)b.classList.toggle('ph-four',!q.hidden);else q.classList.toggle('ph-three',!!total||!!goal);
 };
 if(f){q.remove();b.appendChild(q);b.classList.add('ph-four')}else q.classList.add('ph-three');format.onchange=config;config();
 const controls=row('rating'),rate=controls.createDiv(),rateLabel230=rate.createEl('span')
 const sn230=+m.season||1
 const draftScores230={work:rating170(m.rating),season:series(m.format)?rating170(baseline530(m,sn230)):rating170(m.rating)}
 let mode230=series(format.value)?'season':'work'
 score=stars(rate,draftScores230[mode230],true)
 const refreshScore230=()=>{
  const next=series(format.value)?'season':'work'
  if(next!==mode230){
   draftScores230[mode230]=score()
   mode230=next
   score.set(draftScores230[next])
  }
  rateLabel230.setText(next==='season'?'Nota em Lote · T'+sn230:'Avaliação')
 }
 const lib=controls.createDiv();const shopLabel=lib.createEl('span',{text:'Acervo'});const pair=lib.createDiv({cls:'ph-choice'});
 shopLabel.style.cssText='display:flex;align-items:center;gap:6px'
 const links646=button(shopLabel,'',()=>editLinks639(core,f,{...m,title:title.value,format:format.value,platform:platform15?.value||m.platform,release:release?.value,steamAppId:appFor202(title.value),isbn:isbn?.value,creator:author.value,publisher:publisher?.value,volume:volume.value,productCode:productInput570?.value,collection:group?.value||m.collection},(urls,labels)=>{
 if(labels.length)m.linkLabels102=labels;else delete m.linkLabels102
 if(urls.length)m.shopLinks639=urls
 else delete m.shopLinks639
 }))
 setIcon(links646,'link');links646.createEl('span',{text:'Links'});quiet657(links646,'Links de Compra');shopLabel.style.flexWrap='wrap'
 links646.style.cssText='width:auto!important;max-width:100%!important;height:18px!important;min-height:18px!important;gap:3px!important;font-size:11px!important;white-space:normal!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;color:var(--text-accent)!important'
 const own=button(pair,'Tenho',()=>{owned=!owned;if(owned)wish=false;sync()});
 const want=button(pair,'Wishlist',()=>{wish=!wish;if(wish){owned=false;if(state?.value===states[0])state.value=states[2]}sync()});
 function sync(){links646.style.setProperty('display','inline-flex','important');own.setAttribute('aria-pressed',String(owned));want.setAttribute('aria-pressed',String(wish))}redrawChoices=sync;sync();
 const checkAcervo=()=>{refreshScore230();lib.hidden=!collect(format.value);lib.style.setProperty("display",lib.hidden?"none":"block","important");controls.classList.toggle('p7-solo',lib.hidden)};
 format.onchange=()=>{config();checkAcervo();picker21?.refresh21();paintIdentifiers330();refreshFormat342();cover?.showSwitch?.()};checkAcervo();addPlatform();

 summary=formField(row('wide'),'Resumo',m.summary,null,'textarea');summary.rows=3;
const pub=row('pair');const releaseState2100=formField(pub,'Publicação',effectiveReleaseStatus971(m)||'',[['','Automática'],['announced','Anunciada'],['released','Lançada']]);this.releaseState2100=releaseState2100
release=formField(pub,'Lançamento',String(m.release||'').split('-').reverse().join('/'));release.placeholder='AAAA · MM/AAAA · DD/MM/AAAA'
publisher=formField(pub,labels32(format.value)[1],m.publisher)
isbn=formField(row('wide'),'ISBN',m.isbn||'')
productInput570=formField(row('wide'),'Código de Produto',m.productCode||'')
const isbnRow330=isbn.parentElement.parentElement,identifiers330=form.createDiv({cls:'ph-identifiers330'})
identifiers330.append(isbnRow330)
const serialRow330=identifiers330.createDiv({cls:'ph-line ph-wide ph-identifierRow343'})
issn=formField(serialRow330,'ISSN',m.issn||'');issn.placeholder='0000-0000'
const absent330=serialRow330.createEl('label',{cls:'ph-inlineCheck343 ph-isbnCheck343'})
isbnUnavailable=check343(absent330);isbnUnavailable.checked=m.isbnUnavailable===true
absent330.createEl('span',{text:'Sem ISBN'})
paintIdentifiers330=()=>{
 const physical=product570(format.value)
 productInput570.parentElement.parentElement.style.setProperty('display',physical?'grid':'none','important')
 publisher.parentElement.hidden=physical
 publisher.parentElement.style.setProperty('display',physical?'none':'','important')
 form.querySelector('.ph-main154')?.classList.toggle('productForm572',physical)
 if(quick&&body)body.parentElement.parentElement.hidden=physical

 isbn.disabled=isbnUnavailable.checked;identifiers330.style.display=unit(format.value)==='Páginas'?'':'none'}
isbnUnavailable.onchange=()=>{if(isbnUnavailable.checked)isbn.value='';paintIdentifiers330();this.persist?.()}
paintIdentifiers330()
const pickerRow21=row('wide')
picker21=screenPicker21(pickerRow21,m,()=>({...m,title:title.value,format:format.value,release:launch(release.value),publisher:publisher.value,animeAuto21:!!auto21.value||groupRows21.some(x=>x.f.path===group.value&&x.m.format==='Anime')}))
picker21.updateOrder21=anime=>volume.parentElement.firstElementChild.setText(anime||!volumes22({format:format.value},[])?'Ordem':'Volume')
group.addEventListener('change',picker21.refresh21)
picker21.refresh21()
for(const el of [title,release,publisher])el.addEventListener('input',picker21.refresh21)
const details121=()=>({selectedGame202,selectedScreen21,platform983:format.value==='Jogo'?platform15?.value:'',steam983:format.value==='Jogo'?appFor202(title.value):'',original983:previous671&&title.value===previous671?m.original:'',anime174:picker21?.value?picker21.value==='Anime':picker21?.auto21||undefined,name:title.value,volume:volume.value,hasCover:!!cover?.value,shape267:cover?.shape,setCover:f=>{if(f&&cover)cover.set('[['+f.path+']]',artShapes270.get(f))},isbnUnavailable:()=>isbnUnavailable.checked,markISBNUnavailable330:()=>{isbnUnavailable.checked=true;isbn.value='';paintIdentifiers330()},fields:{title,format,author,publisher,isbn,issn,release,language,get currentTotal(){return total},total:unit(format.value)==='Páginas'?total:null},format:format.value,persist:()=>this.persist?.()})
 this.titleEl.addClass('ph-edition152')
 c.createEl('style',{text:`
 .ph-form-modal .ph-edition152{display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding-inline-end:36px;width:100%;box-sizing:border-box;container-type:inline-size}
 .ph-form-modal .ph-edition152 button.pd-control.complete121{
   flex:none;margin:0!important;height:28px!important;padding:3px 9px!important;border-radius:6px!important;
   border:1px solid #b58af970!important;background:#b58af912!important;color:var(--text-accent,#b58af9)!important;
   font-weight:500!important;line-height:1!important;box-sizing:border-box;white-space:nowrap;
   transition:background-color .14s,border-color .14s
 }
 .ph-form-modal .ph-edition152 button.complete121:first-of-type{margin-inline-start:5px!important}
 .ph-form-modal .ph-edition152 button.complete121:is(:hover,:focus-visible){border-color:#b58af9!important;background:#b58af926!important}
 .ph-form-modal .ph-edition152 button.complete121:active{background:#b58af93b!important}
 @container(max-width:370px){
 .ph-form-modal .ph-edition152 button.pd-control.complete121{width:31px!important;padding:0!important}
 .ph-form-modal .ph-edition152 button.complete121 span{display:none}
 }`})
 const complete=button(this.titleEl,'',()=>metadata121(this.app,details121()))
 complete.addClass('complete121');setIcon(complete,'wand-sparkles');complete.createEl('span',{text:'Completar'})
 const paste=button(this.titleEl,'',()=>paste132(this.app,details121()))
 paste.addClass('complete121');paste.addClass('paste132');setIcon(paste,'clipboard');paste.createEl('span',{text:'Colar Edição'})
 const isbnTool=button(isbn.parentElement.parentElement,'',()=>metadata121(this.app,details121(),true))
isbnTool.addClass('isbn121');setIcon(isbnTool,'scan-barcode');quiet657(isbnTool,'Consultar ISBN ou Buscar pelo Título')
 isbn.parentElement.parentElement.addClass('isbnLine121')
 isbn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();isbnTool.click()}}

author.title='Separe vários nomes com ponto e vírgula.'
 cover=coverEditor(this,form,m,()=>({...details121(),creator:author.value,isbn:isbn.value}));
 const seasonSwitch=form.createEl('label',{cls:'ph-inlineCheck343 seasonSwitch976'})
 cover.bySeason=check343(seasonSwitch)
 cover.bySeason.checked=!!m.showSeasonCovers976
 seasonSwitch.createSpan({text:'Capas por temporada'})
 cover.showSwitch=()=>seasonSwitch.style.setProperty('display',series(format.value)?'flex':'none','important')
 cover.showSwitch()
 if(quick){
  const lookup=button(this.titleEl,'',()=>intake150(core,false,null,async item=>{
   if([author,publisher,isbn,release,volume,total,group].some(e=>e?.value)||cover.value||title.value.trim()&&title.value.trim()!==item.title){
    if(!await ask(this.app,'Usar Esta Edição?','Substituir os dados da edição e desvincular a capa anterior? A data, a situação, o acervo, a nota, o resumo e o comentário serão mantidos.'))return
   }
   if(!c.isConnected)return
   title.value=item.title||''
   if(media.includes(item.format)){format.value=item.format;format.onchange()}
   selectedGame202(item)
   if(format.value==='Jogo'&&platforms15.includes(item.platform))platform15.value=item.platform
   selectedScreen21(item)
   if(format.value==='Anime'){
    author.value=author.value.trim()||item.author||''
    publisher.value=publisher.value.trim()||item.studio174||item.publisher||''
   }else{author.value=item.author||'';publisher.value=item.publisher||''}
   isbn.value=isbnBR(item.isbn);issn.value=issn330(item.issn);isbnUnavailable.checked=item.isbnUnavailable===true&&!isbn.value;paintIdentifiers330();if(categoryOf(item.format)!=='Cinema'||!release.value.trim())release.value=String(item.release||'').split('-').reverse().join('/')
   volume.value=item.volume||''
   const compatible22=targetGroups240(partnerScope240(core,options22),item.collection,item.format,partnerValue240,'',item)
   if(!group.value&&compatible22.length===1&&[...group.options].some(o=>o.value===compatible22[0].f.path))group.value=compatible22[0].f.path
   paintPartner240()
   if(total)total.value=item.total||''
   language?.apply222(item.language,item.languageAmbiguous222)
   picker21.refresh21();cover.set('');this.persist?.()
   if(item.url||item.alt){
    try{
     const image=await image150(item)
     if(c.isConnected&&!cover.value&&title.value===item.title&&isbn.value===String(item.isbn||''))await crop(this.app,image,details121(),file=>details121().setCover(file))
    }catch{if(c.isConnected)new Notice('Dados preenchidos. A capa não está disponível.')}
   }
  },isbn.value.trim()||title.value.trim(),false,false,'','',group.value?!!options22.find(g=>g.f.path===group.value)?.m.partner240:partnerValue240))
  lookup.addClass('complete121');setIcon(lookup,'search');lookup.createEl('span',{text:'Buscar Edição'})
 }
 const main154=form.createDiv({cls:'ph-main154'}),edition154=form.createDiv({cls:'ph-side154'})
 main154.append(a,b)
 if(!f)main154.append(q)
 main154.append(controls,summary.parentElement.parentElement)
 if(quick){
  body=formField(row('wide'),'Comentário','',null,'textarea');body.rows=3
  body.placeholder='Opcional · Histórico da Obra'
  main154.append(body.parentElement.parentElement)
 }
 edition154.append(pub,productInput570.parentElement.parentElement,pickerRow21,identifiers330,form.querySelector('.v-cover'),seasonSwitch)
 editorLayout658(this)
 paintIdentifiers330()






 }else{
 const main658=k==='collection'?form.createDiv({cls:'ph-main154 entity658 collectionEditor272'}):null
 const a=main658?main658.createDiv({cls:'ph-line ph-wide'}):row('twoone');title=formField(a,k==='collection'?'Título':'Título Opcional',m.title||'');if(k==='collection'){a.addClass('p11-collection');a.addClass('pubRow222')
 a.createEl('style',{text:`
 .ph-form .ph-line.p11-collection.pubRow222{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(135px,30%) minmax(86px,20%)!important;align-items:end}
 .ph-form .pubRow222>label{min-width:0}
 @container(max-width:480px){
 .ph-form .ph-line.p11-collection.pubRow222{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)!important}
 .ph-form .pubRow222>label:first-of-type{grid-column:1/-1}}
 `})
 publication222=formField(a,'Publicação',m.publication222||'',[['','—'],...Object.entries(publicationNames222)])
 publication222.addClass('publication222')
 const existing222=f?members22(core.rows(),f.path):[]
 const boxLabel=title.parentElement.querySelector('span')
 boxLabel.addClass('ph-tools102')
 const boxes=button(boxLabel,'',ev=>{
  ev?.preventDefault();ev?.stopPropagation()
  const scope=partnerScope240(core)
  const members=existing222.filter(x=>scope.full.has(f?.path)===scope.full.has(x.f.path))
  boxEditor102(core,m,members,title.value,paintBoxes)
 })
 boxes.addClass('ph-boxButton102')
 const paintBoxes=()=>{
  boxes.empty();setIcon(boxes,'package')
  boxes.createSpan({text:'Boxes'+(m.purchaseBoxes102?.length?' · '+m.purchaseBoxes102.length:'')})
 }
 paintBoxes()
 const nums261=publication261(m,existing222)
 total=numeric(a,'Total Final',m.publication222==='ongoing'?nums261.published??'':m.total||'',1)
 total.max=10000
 const forecast=main658.createDiv({cls:'ph-line ph-pair forecast272'})
 announcedInput261=numeric(forecast,'Anunciados',m.announced261?nums261.announced:'',1)
 expectedInput261=numeric(forecast,'Total Previsto',m.expected261||'',1)
 announcedInput261.placeholder=String(nums261.announced||'—')
 expectedInput261.placeholder='—'
 announcedInput261.max=expectedInput261.max=10000
 publication222.onchange=()=>{
  const open=publication222.value==='ongoing',print=volumes22({format:format?.value||m.format},existing222)
  total.min=open?0:1
  total.parentElement.firstElementChild.setText(open?'Publicados':'Total Final')
  total.placeholder='—'
  main658.dataset.publication272=open?'ongoing':'other'
  forecast.style.setProperty('display',open?'grid':'none','important')
  announcedInput261.disabled=expectedInput261.disabled=!open
 }
 publication222.onchange()
 }else day=dayField(a,m.date);
 if(['note','quote'].includes(k)&&(parent||m.work)&&(record||m.eventId)){
 source=parent||v.getAbstractFileByPath(m.work);
 if(source){
 parentDoc=await v.read(source);linked=history(splitDoc(parentDoc).body).sort(order);
 if(linked.length){
 const ix=linked.findIndex(r=>record?r.index===record.index&&r.raw===record.raw:m.eventId&&r.data.id===m.eventId);
 if(record&&ix<0)throw Error('O registro mudou. Reabra a anotação.');
 const rowLink=row('wide');
 linkField=formField(rowLink,'Vincular ao Histórico',ix<0?'':String(ix),[['','Obra Inteira'],...linked.map((r,i)=>[String(i),refLabel(r)+' · '+(r.text.slice(0,30)||statusText({...core.meta(source),status:r.status}))])]);
 }
 }
 }

 if(k==='collection'){
 editorLayout658(this)
 const side=form.createDiv({cls:'ph-side154'})
 const base=f?focus625(members22(core.rows(),f.path))?.m||{}:{}
 const meta=main658.createDiv({cls:'ph-line ph-twoone'})
 author=formField(meta,labels32(m.format||base.format)[0],authorsOf(m.creator).join('; '))
 author.placeholder=base.creator||'Automática'
 format=formField(meta,'Formato',m.format||'',[['',base.format?'Auto · '+base.format:'Automático'],...new Set([...media,m.format].filter(Boolean))])
 summary=formField(main658.createDiv({cls:'ph-line ph-wide summary658'}),'Resumo',m.summary,null,'textarea')
 const pub=side.createDiv({cls:'ph-line ph-pair'})
 release=formField(pub,'Lançamento',String(m.release||'').split('-').reverse().join('/'))
 release.placeholder='AAAA · MM/AAAA · DD/MM/AAAA'
 publisher=formField(pub,labels32(format.value||base.format)[1],m.publisher)
 format.onchange=()=>{
  applyLabels32(format.value||base.format,author,publisher)
  publication222.onchange()
 }
 format.onchange()
 publisher.placeholder=base.publisher||'Automático'
 cover=coverEditor(this,side,m,()=>({name:title.value,creator:author.value||base.creator,format:format.value||base.format,collection658:true}))
 }
 if(k==='collection'){
 body={value:doc?.body?.trimEnd()||''}
 if(edit)wishlist621(this.titleEl,core,f,m,title,total,src)
 }else{
 body=formField(row('wide'),k==='quote'?'Trecho':'Texto',doc?.body?.trimEnd()||'',null,'textarea');body.rows=6;
 if(['thought','idea','pensamento','ideia'].includes(k))diaryType176=diary176(this,title,day,body,k,edit)
 else if(k==='note'||k==='quote'){
  const quote=k==='quote'
  day.parentElement.parentElement.style.cssText='display:flex!important;align-items:center'
  compactDay1042(day)
  writingPaper1042(title,body,{edit,wash:quote?'#83bbae10':'#83a7d410',label:quote?'Trecho':'Texto',placeholder:quote?'Que trecho você quer guardar?':'O que você quer anotar?'})
 }
 }
 }
const foot=c.createDiv({cls:'ph-foot'});
 if(work||k==='collection'){
 const area=publisher.parentElement.parentElement
 const current222=()=>({...m,type:work?'work':'collection',title:title.value,format:format.value,creator:author.value,publisher:publisher.value,isbn:isbn?.value,release:launch(release?.value),collection:group?.value})
 const rows222=()=>core.rows().filter(x=>x.f.path!==f?.path)
 language=languageEditor222(area,m,current222,rows222,f?.path)
 if(k==='collection')collectionMode209=formField(area,'Situação',dropped209(m)?states[4]:'',[['','Automática'],states[4]])
 for(const el of [group,isbn,title,author,format?.element??format,publisher,release,language].filter(Boolean)){
  el.addEventListener('change',language.refresh222)
  el.addEventListener('input',language.refresh222)
 }
 language.refresh222()
 }
 const themeEdit30=work||k==='collection'?themeEditor30(this,form,m,format,work,summary,core,group,f):null
 refreshFormat342=()=>{themeEdit30?.refresh();language?.refresh222()}
 const canMark240=!log&&(work||k==='collection'||!(parent||m.work)||!!m.partner240)
 const groupOwner240=work?new Map(options222.filter(x=>x.m.type==='collection').map(x=>[x.f.path,x.m.partner240===true])):null
 const options240=group?[...group.options]:[]
 let partnerValue240=groupOwner240?.get(group?.value)??(m.partner240===true)
 const heart240=canMark240?partnerButton240(this.titleEl,partnerValue240,'Da Minha Namorada',on=>{
  partnerValue240=on;paintPartner240();this.persist?.()
 },'partner-entry240'):null
 const paintPartner240=()=>{
  if(!heart240)return
  const key=group?.value,fromGroup=groupOwner240?.get(key)
  if(fromGroup!==undefined)partnerValue240=fromGroup
  if(group){
   const matches=options240.filter(o=>!groupOwner240.has(o.value)||groupOwner240.get(o.value)===partnerValue240)
   group.replaceChildren(...matches)
   group.value=key
  }
  heart240.disabled=fromGroup!==undefined
  partnerPaint240(heart240,partnerValue240)
  const label=heart240.querySelector('.profileLabel510')||heart240.createEl('span',{cls:'profileLabel510'})
  label.setText(partnerValue240?'Dela':'Meu Perfil')
  if(!heart240.classList.contains('named510')){heart240.classList.add('named510');heart240.style.cssText+=';width:auto!important;max-width:none!important;flex:0 0 auto!important;gap:4px!important;padding-inline:6px!important;font-size:11px!important'}
  if(heart240.disabled)heart240.setAttribute('title','Perfil Definido pela Coleção');else heart240.removeAttribute('title')
 }
 group?.addEventListener('change',paintPartner240)
 paintPartner240()
 const inputs=()=>({announcedInput261,expectedInput261,publication222,diaryType176,collectionMode209,picker21,auto21:picker21&&auto21,format,day,time,season,total,pos,state,group,volume,author,summary,platform15,goal,isbn,productInput570,issn,release,publisher,language});
 this.extra={read:()=>({partnerValue240,isbnUnavailable330:isbnUnavailable?.checked,...themeEdit30?.read(),...Object.fromEntries(Object.entries(inputs()).filter(([,e])=>e).map(([k,e])=>[k,e.value])),repeat,pin,owned,wish,languageHint222:language?.hint222(),languages993:language?.draft993(),art:cover?.value,artMember273:cover?.member||'',artShape270:cover?.shape,artShapeExplicit270:cover?.shapeExplicit,stars:score?.(),locked}),
 restore:t=>{
 if(format&&t.format){format.value=t.format;if(platform15&&t.format==='Jogo')platform15.value=t.platform15;format.onchange?.()}
 if(group&&t.group!=null)group.value=''
 if(typeof t.partnerValue240==='boolean')partnerValue240=t.partnerValue240
 paintPartner240()
 for(const [name,e] of Object.entries(inputs()))if(e&&t[name]!=null){if(name==='group'&&t[name]&&!Array.from(e.options).some(x=>x.value===t[name])){new Notice('Confira a coleção do rascunho.');continue}e.value=t[name]}
 paintPartner240()
 picker21?.refresh21()
 publication222?.onchange()
 language?.restore222(t.languageHint222)
 language?.restore993(t.languages993)
 if(isbnUnavailable&&typeof t.isbnUnavailable330==='boolean'){isbnUnavailable.checked=t.isbnUnavailable330;paintIdentifiers330()}
 themeEdit30?.restore(t)
 locked=!!t.locked;repeat=t.repeat;pin=t.pin;if(typeof t.owned==='boolean')owned=t.owned;if(typeof t.wish==='boolean')wish=t.wish;redrawChoices();if(score)score.set(t.stars);
 if(cover){const explicit=t.artShapeExplicit270??cover.shapeExplicit;if(t.artMember273&&cover.setMember)cover.setMember(t.artMember273,t.artShape270,explicit);else cover.set(t.art||'',t.artShape270,explicit);}
 if(pos){const s=state.value;refreshPreview();state.value=s}
 }};
 const snapshot510=()=>JSON.stringify([title?.value,body?.value,day?.value,m.shopLinks639,m.linkLabels102,m.purchaseBoxes102,m.boxCovers102,m.boxMode102,cover?.bySeason?.checked,cover?.cropPending510,this.releaseState2100?.value,this.extra.read()])
 const initial510=edit&&(work||k==='collection')?snapshot510():null
 const draft=log?draft10(this,['log',f.path,record?.data.id??(record?record.date+'-'+record.index:'new')],[body.heading12,body],foot):draft10(this,[({pensamento:'thought',ideia:'idea',obra:'work'})[k]||k,f?'edit':'new',f?.path||parent?.path||'',record?.data?.id??record?.index??null],[title,day,body].filter(Boolean),foot,linkField,linked);
 if(summary)editor625(summary)

 if(!edit&&!parent&&(k==='obra'||k==='collection')){
 const series=k==='collection'
 const nav=fn=>()=>{this.close();fn()}
 const smart=button(foot,'Importação Inteligente',nav(()=>intake150(core,false,this.other1517,null,title.value.trim(),false,series,publication222?.value==='ongoing'?'':total?.value,'',partnerValue240)))
 smart.style.color='#b89adf'
 }
 if(themeEdit30)actions510(this,form,work,()=>this.conflict||snapshot510()!==initial510,themeEdit30.tags811)
 if(work&&(this.addEdition700||m.work700)){
  if(this.addEdition700&&state){state.value=states[2];state.disabled=true}
  const details=form.createEl('details');details.createEl('summary',{text:'Detalhes da Edição'})
  const fields=details.createDiv({cls:'ed700'})
  details.createEl('style',{text:style700})
  editionFields700=[['translation700','Tradução'],['credits700','Créditos Editoriais'],['notes700','Observações da Edição']].map(([k,t])=>[k,formField(fields,t,m[k]||'',null,k==='notes700'?'textarea':'text')])
 }
 if(edit&&(log||work||k==='collection'||['thought','idea','note','quote'].includes(k))){
 const del=button(foot,'',()=>{
 if(!log&&m.work700)return new Notice('Desvincule a edição antes de excluir. O histórico compartilhado será protegido.')
 const dlg=new Modal(this.app),box=dlg.contentEl;box.addClass('ph-form');
 dlg.titleEl.setText(log?'Excluir Registro?':'Excluir '+noun+'?');
 box.createEl('p',{text:log?'Remover o registro de '+record.date+' de '+(m.title||f.basename)+'? As anotações continuam na obra.':'Mover “'+(m.title||f.basename)+'” para a lixeira?'+(k==='collection'?' As obras continuarão na Estante, sem vínculo com a coleção.':work?' O histórico e a resenha vão com a ficha. Anotações, citações e capas serão mantidas.':'')});
 const end=box.createDiv({cls:'ph-foot'});
 button(end,'Cancelar',()=>dlg.close());
 const yes=button(end,'Excluir',async()=>{
 if(yes.disabled)return;yes.disabled=true;
 try{
 if(log)await v.process(f,s=>{
 if(s!==src)throw Error('A ficha mudou. Reabra o registro.');
 const body=doc.body.slice(0,record.index)+doc.body.slice(record.end),entries=history(body).sort(order),last=entries[0],meta={...m};
 if(game(meta.format)&&meta.platinum&&record.status===states[1]&&!platinumEvent921(record)&&meta.finished===record.date)delete meta.finished
 syncHistory262(meta,entries)
 return writeDoc(meta,body)
 });
 else{
 const path=f.path
 const check=async()=>{if(v.getAbstractFileByPath(path)!==f||await v.read(f)!==src)throw Error('A ficha mudou. Reabra o editor.')}
 await check()
 const wasHers240=partnerScope240(core).full.has(path)
 const key=work?'work':k==='collection'?'collection':null,undo=[]
 try{
 const detach=work?workLinkMapper980(path,null):null
 if(key)for(const row of core.rows().filter(r=>r.f!==f&&(detach?workLinkChanges980(r.m,detach):r.m[key]===path||extra22(r.m).some(a=>a.path===path)))){
 const child=row.f
 await this.app.fileManager.processFrontMatter(child,a=>{
 if(key==='collection'){
  if(stamp22(row.m)!==stamp22(a))throw Error('Vínculo alterado. Reabra o editor.')
  const prior=snapshot22(a)
  changeLink22(a,path,null)
  preserveThemes330(a,row.m)
  if(!paths222(a).length&&wasHers240)a.partner240=true
  else delete a.partner240
  const after=stamp22(a)
  undo.push(()=>this.app.fileManager.processFrontMatter(child,b=>{
   if(stamp22(b)!==after)throw Error('Vínculo alterado.')
   restore22(b,prior)
  }))
  return
 }
 const restore=detachWork980(a,row.m,detach,wasHers240)
 undo.push(()=>this.app.fileManager.processFrontMatter(child,restore))
 })
 }
 await check()
 await v.trash(f,false)
 }catch(e){
 if(v.getAbstractFileByPath(path)===f){
 let failed=false
 for(const revert of undo.reverse())try{await revert()}catch{failed=true}
 if(failed)throw Error('Exclusão interrompida. Confira os vínculos das fichas.')
 }
 throw e
 }
 }
draft?.clear(); dlg.close();this.close();core.refresh();new Notice(log?'Registro excluído.':'Nota na lixeira.')
 }catch(e){yes.disabled=false;new Notice(e.message)}
 });yes.addClass('p9-trash');dlg.open()
 });del.addClass('p9-trash');setIcon(del,'trash-2');quiet657(del,'Excluir')
 }

 if(log){
 const toggle=(ico,label,on,fn)=>{const btn=button(foot,'',()=>{on=!on;fn(on);draft&&this.persist?.();btn.setAttribute('aria-pressed',String(on))});
 btn.setAttribute('aria-pressed',String(on));setIcon(btn,ico);btn.createEl('span',{text:label});btn.style.setProperty('width','auto','important');btn.style.setProperty('max-width','none','important')};
 foot.style.flexWrap='wrap';if(!platinumEvent921(record))toggle('rotate-ccw','Revisita',repeat,v=>{repeat=v;if(platinumLog921(m,record)){const option=Array.from(state.options).find(o=>o.value===states[1]);if(option)option.textContent=v?present(states[1]):'Platina'}});toggle('pin','Fixar Registro',pin,v=>pin=v)
 }
 button(foot,draft?'Fechar':'Cancelar',()=>this.close());
 const submit=button(foot,log&&!edit?'Registrar':'Salvar',async()=>{
 if(submit.disabled)return;
if(release&&!validLaunch(launch(release.value)))return new Notice('Lançamento inválido. Use ano, mês/ano ou dia/mês/ano.')
 if(work&&!product570(format.value)&&this.releaseState2100?.value==='announced'&&future261(null,{release:launch(release.value),releaseStatus:'announced'},date())&&(normalize(m.status)!==states[2]&&f||m.started||m.finished||+m.position>0||!f&&state?.value!==states[2]))return new Notice('Uma obra ainda anunciada não pode ter consumo.')
 if(work&&this.releaseState2100?.value==='released'&&releaseWindow261({release:launch(release.value)},date())==='future')return new Notice('Uma obra lançada não pode ter data futura.')
 const t=title?.value.trim()||'',d=day?day.value:m.date||date(),b=body?.value.trim()||'';
 if(day&&d&&(d.length!==10||!validLaunch(d)))return new Notice('Confira a data e use quatro dígitos para o ano.')
 if(!d||((work||k==='collection')&&!clean(t))||(!work&&!log&&!t&&!b))return new Notice('Confira o título, o texto e a data.');

 const fmt=format?.value||m.format,platinum=game(fmt)&&(goal?goal.value==='yes':!!m.platinum),u=game(fmt)&&!platinum&&!(log?!!pos:game(m.format)&&!m.platinum&&m.position!=null)?'':unit(fmt),tally=u==='%'&&k!=='collection'?100:total?.value?Number(total.value):null;
 let n=pos?.value?Number(pos.value):null;
 if(season&&!season.value)return new Notice('Informe a temporada.');if([pos,total,season].some(x=>x&&(!x.validity.valid||x.value&&!Number.isSafeInteger(Number(x.value)))))return new Notice('Confira os números inteiros.');
 if(log&&series(fmt)&&season&&(!record||record.data.n!==n||record.date!==d||+record.data.season!==+season.value)){
 try{assertReleasedProgress320(m,+season.value,n,d,record?.data.n===n&&+record.data.season===+season.value?record.data.checked22:null);if(state.value!==states[2]&&state.value!==states[4]&&(d>date()||!releasedInternal320(seasonDate320(m,+season.value),m.seasonReleaseStatus320?.[season.value],d)))throw Error('Não é possível registrar consumo antes do lançamento.')}catch(e){return new Notice(e.message)}
 }
 if(series(fmt)&&tally!=null&&m.checked22?.[season?.value||m.season||1]?.some(ep=>ep>tally))return new Notice('O total excluiria episódios assistidos.')
 if(tally!=null&&(n??(!log?m.position:0))>tally)return new Notice('O progresso ultrapassa o total.');
 if(log&&u&&!season&&!game(fmt)&&state.value===states[1]&&tally&&(!record||state.value!==record.status||n!==record.data.n||tally!==record.data.total))n=tally;
 if(log&&u&&!season&&tally&&n===tally&&(!record||state.value!==record.status||n!==record.data.n||tally!==record.data.total)){
 if(locked&&state.value!==states[1]){if(!await ask(this.app,'Concluir a obra?','Você alcançou o total. Volte para revisar ou confirme a conclusão.'))return}
 state.value=states[1]};
 if(log&&!record&&(!season||+season.value===(m.season||1))&&!b&&!body.heading12.value.trim()&&!repeat&&state.value===m.status&&n===(m.position??null)&&tally===(m.total??null))return new Notice('Atualize o progresso ou escreva um comentário.');
 if(log&&record&&game(fmt)&&platinum&&!platinumEvent921(record)&&record.status===states[1]&&n===100&&record.data.n!==100){
 if(!await ask(this.app,'Corrigir a campanha original?','Confirmar altera o registro da campanha. Para guardar a platina em outra data, volte e use Registrar Progresso.'))return
 }
 if(k==='collection'&&publication222.value==='ongoing'){
  if([announcedInput261,expectedInput261].some(el=>!el.validity.valid))return new Notice('Confira os números de publicação.')
  const announced=+announcedInput261.value,expected=+expectedInput261.value
  const last=f?collectionLimit222(members22(core.rows(),f.path)):0
  if(announced&&announced<Math.max(tally||0,last))return new Notice('Inclua os publicados e as pré-vendas já cadastradas no total de anunciados.')
  if(expected&&expected<Math.max(tally||0,announced,last))return new Notice('O total previsto é menor que a quantidade conhecida.')
 }
 if(k==='collection'&&f&&tally&&collectionLimit222(members22(core.rows(),f.path))>tally&&publication222.value!=='ongoing')return new Notice('O total final é menor que a última posição cadastrada.')


 submit.disabled=true;if(heart240)heart240.disabled=true
 const initial222=snapshot22(m)
 try{
 if(this.conflict&&!await ask(this.app,'Salvar sobre a versão atual?','A ficha mudou desde o rascunho. Revise antes de confirmar.'))return;
 if(work&&product570(fmt)){
  const item={format:fmt,creator:author.value,title:t,productCode:productInput570.value.trim(),total:tally}
  const issue=checkProduct570(item)
  if(issue)throw Error(issue)
  if(f&&!product570(m.format)&&(m.started||m.finished||m.position||history(doc.body).some(e=>!e.data.initial)))throw Error('Esta ficha já tem consumo. Preserve o histórico.')
  if(sameOwner240(core.rows(),{partner240:partnerValue240,collection:group?.value}).some(x=>x.m.type==='work'&&x.f.path!==f?.path&&sameProduct570(item,x.m)))throw Error('Produto já cadastrado neste acervo.')
 }
 if(work&&unit(format.value)==='Páginas')entryIdentifiers982(isbn.value.trim(),issn.value.trim(),isbnUnavailable.checked,doc?.m)
 const link222=work&&(only222||group.value!==(m.collection||'')||!f&&group.value)
 const transfer222=link222&&f&&paths222(m).length
 if(transfer222){
  const target222=group.value
  if(!await ask(this.app,target222?'Transferir obra?':'Retirar da coleção?',moveText222(options222,m,target222))){reset222();return}
  if(group.value!==target222)throw Error('A seleção mudou. Revise antes de confirmar.')
 }
 if(link222){
  if(!c.isConnected||f&&(v.getAbstractFileByPath(f.path)!==f||await v.read(f)!==src))throw Error('A obra mudou. Reabra a ficha.')
  await checkGroups222(core,options222,[...paths222(m),group.value])
 }
 if(work&&group.value){
 const rows=core.rows(),g=rows.find(x=>x.f.path===group.value),others=members22(rows,group.value).filter(x=>x.f.path!==f?.path)
 if(link222&&(!g||g.m.type!=='collection'||f&&!!g.m.phExample161!==!!m.phExample161))throw Error('Confira a coleção de destino.')
 if(g&&!!g.m.partner240!==partnerValue240)throw Error('O coração da coleção mudou. Reabra a ficha.')
 if(!volume.value.trim()&&m.collection!==group.value){
  const plan=inventory(g?.m||{},others)
  volume.value=String(plan.blank[0]||plan.end+1)
 }
 if(g?.m.total&&+volume.value>+g.m.total&&(!f||String(m.volume)!==volume.value||m.collection!==group.value))throw Error('A posição ultrapassa o total da coleção.')
 if(g?.m.total&&others.length>=g.m.total&&m.collection!==group.value)throw Error('Coleção cheia. Aumente o total antes de incluir outra obra.');
 if(volume.value.trim()&&others.some(x=>String(x.m.volume||'').localeCompare(volume.value.trim(),'pt',{numeric:true,sensitivity:'base'})===0)&&(!f||m.volume!==volume.value||m.collection!==group.value)&&!await ask(this.app,format.value==='Anime'?'Posição já usada':'Volume já cadastrado',format.value==='Anime'?'Manter também este título?':'Manter também esta edição?'))return
 }

 let target=f,next=doc?.body||'';
 if(log){if(!validHistoryTime835(time.value))throw Error('Informe um horário válido.');if(series(m.format))freeze530(m,seasonStats174(m).rows);const priorSeasons320=series(m.format)?Object.fromEntries(seasonStats174(m).rows.map(r=>[r.id,r.n])):{};delete m.emptyHistory;delete m.completedBefore20;delete m.progress261;delete m.snapshot261;
const kept22=season?(record?.data||history(doc.body).sort(order).find(e=>+(e.data.season||1)===+season.value&&e.data.n!=null)?.data):null
 let logHeading=body.heading12.value.trim().replaceAll('-->','→')
 if(season&&record&&logHeading===record.data.heading&&/^(Assistido|Desmarcado) · T\d+ Ep\. \d+$/.test(logHeading)&&(record.data.n!==n||+record.data.season!==+season.value)){
  logHeading=''
 }
 const oldGame=game(m.format)&&(m.platinum||platinumEvent921(record))?history(doc.body).sort(order):null
 const gameLog=oldGame?gameLog921(m,record,state.value,repeat,n,d,time.value,oldGame):null
 if(oldGame&&record&&record.status===states[1]&&!platinumEvent921(record)&&!record.repeat&&record.date===m.finished&&campaign921(oldGame)?.index===record.index){
 if(oldGame.some(e=>platinumEvent921(e)&&(d>e.date||d===e.date&&time.value>e.data.time)))throw Error('A conclusão da campanha precisa vir antes da platina.')
 if(state.value===states[1]&&!repeat)m.finished=d
 else delete m.finished
 }
 const savedId=gameLog?.id||record?.data.id||recordId121(),line=block(d,(repeat?'Revisita · ':'')+state.value,b,{...(record?.data.episode530&&record.data.n===n&&+record.data.season===+season?.value?{episode530:record.data.episode530}:{}),...(log700?log700(repeat,n):{}),heading:logHeading,id:savedId,season:season?+season.value:null,time:time.value,pin,n:gameLog?gameLog.n:n,total:tally,u,...(season?{prior22:record?.data.prior22||Object.fromEntries(Object.entries(priorSeasons320).filter(([k,v])=>+k!==+season.value&&v))}:{}),...(season&&kept22?.checked22&&kept22.n===n&&+kept22.season===+season.value?{checked22:kept22.checked22}:{})});
 next=record?next.slice(0,record.index)+line+'\n'+next.slice(record.end):next.trimEnd()+'\n\n'+line;
 if(gameLog?.trophy)next=next.trimEnd()+'\n\n'+gameLog.trophy
const entries=history(next).sort(order),last=entries[0];

 if(season){
 const sn=+season.value;if(entries.find(e=>(e.data.season||1)===sn)?.data.id===savedId&&(!record||(record.data.total??seasonMap[sn]??null)!==tally))seasonMap[sn]=tally;m.seasons=seasonMap
 }else if(!m.hub700&&last.data.id===savedId&&(!record||String(tally??'')!==String(record.data.total??m.total??'')))m.total=tally;
 syncHistory262(m,entries)
 if(season)roll530(m)
 // When this is the latest record, persist completion from its actual episodes,
 // without fabricating a rating or rewriting any other historical record.
 if(season&&last?.data.id===savedId&&[states[0],states[2]].includes(m.status)){
  const rows=seasonStats174(m,d).rows,derived=effectiveSeriesStatus320(m,d)
  if(derived!==m.status){
   m.status=derived
   if(derived===states[1])m.completedBefore20=Object.fromEntries(rows.map(r=>[r.id,r.n]))
   next=next.slice(0,last.index)+'### '+last.date+' · '+(last.repeat?'Revisita · ':'')+derived+next.slice(last.start)
  }
 }
 if(!m.hub700&&m.total&&m.position>m.total)throw Error('Total menor que a posição atual.');



 }else{
 if(canMark240){
  if(partnerValue240&&!(work&&groupOwner240.has(group.value)))m.partner240=true
  else delete m.partner240
 }
 if(language)language.save222(m)
 if(work){
  const appId=appFor202(t)
  if(appId)m.steamAppId=appId
  else delete m.steamAppId
 }
 m.title=t||d;if(!work&&k!=="collection"&&!f)m.noteTime=clock();
 if(!f)m.type=diaryType176?.value||({quick:'work',obra:'work',pensamento:'thought',ideia:'idea'})[k]||k;
 if(!work||!f)m.date=d;
 if(summary&&String(m.summary??'').replace(/\r\n?/g,'\n')!==summary.value){
  m.summary=summary.value.trim()?summary.value:''
  delete m.summarySource200
 }
if((work||k==='collection')&&cover){if(unitArt270(cover.shape)||k==='collection'&&cover.shapeExplicit)m.coverShape267=cover.shape;else delete m.coverShape267}
if(k==='collection'){
 if(cover.member&&members22(core.rows(),f?.path).some(x=>x.f.path===cover.member))m.coverMember273=cover.member
 else delete m.coverMember273
 savePublication222(m,publication222.value,tally,+announcedInput261.value,+expectedInput261.value)
 if(collectionMode209.value===states[4])m.status=states[4]
 else if(dropped209(m)){
  if(normalize(m.status)===states[4])delete m.status
  if(normalize(m.estado)===states[4])delete m.estado
 }
 for(const [key,value] of Object.entries({creator:author.value.trim(),format:format.value,publisher:publisher.value.trim(),release:launch(release.value),cover:cover.value})){
 if(value)m[key]=value
 else delete m[key]
 }
}
 if(work&&!series(format.value)&&score()!==(rating170(m.rating)||null)){m.ratedAt625=score()?Date.now():null;if(f&&score())m.affinityRatedAt312=m.ratedAt625;else delete m.affinityRatedAt312}
 if(work&&platform15){
 if(format.value==='Jogo'&&platform15.value)m.platform=platform15.value;
 else if(format.value!=='Jogo'||platform15.changed16||platforms15.includes(m.platform))delete m.platform
 }
 if(work){
 if(unit(m.format)!==u)m.position=null;
 m.total=tally;if(f)m.status=normalize(m.status,format.value);
 m.platinum=platinum;if(game(format.value)&&!platinum&&!u)m.position=null;
 if(series(format.value)&&cover?.bySeason){
  if(cover.bySeason.checked)m.showSeasonCovers976=true
  else delete m.showSeasonCovers976
 }
 if(series(format.value)){m.season=m.season||1;m.seasons={...seasonMap,[m.season]:tally}}
 else {for(const key of ['episodeRatings530','seasonRatings230','semanticParts','season','seasons','seasonPositions','checked22','tv174','episodeNames','episodeReleases','seasonReleases320','seasonReleaseStatus320','episodeReleaseStatus320','knownEpisodes320','seasonReleaseLocks320','episodeReleaseLocks320','imported174','manualTotals20','manualNames20','seasonTitles20','completedBefore20','excludedSeasons344','episodeLayout345'])delete m[key]}

 if(this.releaseState2100?.value)m.releaseStatus=this.releaseState2100.value;else delete m.releaseStatus
 editionInfo200(m,cover.value,launch(release.value),tally,isbn.value)
 Object.assign(m,{release:launch(release.value),publisher:publisher.value.trim(),creator:author.value.trim(),format:format.value,category:categoryOf(format.value),collection:group.value,volume:volume.value.trim(),rating:series(format.value)?(m.rating??null):score(),...(collect(format.value)?{owned,wishlist:wish}:{}),isbn:unit(format.value)==='Páginas'&&!isbnUnavailable.checked?isbnBR(isbn.value):'',cover:cover.value});
 if(product570(m.format)&&productInput570.value.trim())m.productCode=productInput570.value.trim();else delete m.productCode
 if(unit(m.format)==='Páginas'&&issn330(issn.value))m.issn=issn330(issn.value);else delete m.issn
 if(unit(m.format)==='Páginas'&&isbnUnavailable.checked)m.isbnUnavailable=true;else delete m.isbnUnavailable
 if(series(m.format)){
  const id=+m.season||1
  if(baseline530(m,id)!==score()){
   if(score()&&!seasonStats174(m).rows.find(r=>r.id===id)?.n)throw Error('Marque um episódio como assistido antes de avaliar.')
   putRatings230(m,[[id,score()]])
  }
  else migrateRatings230(m)
 }
 if(link222){
  if(!initial222.collection&&initial222.volume!=null&&String(initial222.volume)!=='')m.priorVolume22=initial222.volume
  delete m.additionalCollections22
  if(!group.value)delete m.priorVolume22
 }
 picker21.refresh21();screenSave21(m,picker21.value,picker21.auto21)
 delete m.url;if(!f){if(m.collection&&core.rows().some(r=>r.f.path===m.collection&&r.m.phExample161))m.phExample161=true;m.status=collect(m.format)&&wish&&state.value===states[0]?states[2]:state.value;delete m.affinityRatedAt312;if(!game(fmt)&&m.status===states[1])m.position=tally;next='## Histórico\n\n'+block(d,m.status,b,{time:clock(),initial:!quick,n:m.position,total:m.total,u})}
 if(!f&&m.releaseStatus==='announced'&&future261(null,m,date())){m.date='';m.emptyHistory=true;next='## Histórico'}
 if(product570(m.format)){delete m.isbn;delete m.position;if(!f){m.status=states[2];m.date='';m.emptyHistory=true;next='## Histórico'}}
 }else{
 next=b;if(parent){m.work=parent.path;if(core.meta(parent)?.phExample161)m.phExample161=true}
 if(linkField){
 const ev=linkField.value===''?null:linked[Number(linkField.value)];
 if(ev&&!ev.data.id){
 const newId21=recordId121()
 await v.process(source,s=>{
 if(s!==parentDoc)throw Error('O histórico mudou. Reabra a anotação.');
 const doc=splitDoc(s),base=s.indexOf(doc.body,s.indexOf('\n---')+4);
 if(base<0)throw Error('Confira a ficha de origem.');
 const idx=base+ev.start;
 return s.slice(0,idx)+'\n<!-- ph6 '+JSON.stringify({...ev.data,id:newId21,time:historyTime835(ev.data.time,ev.data.kind==='rating')})+' -->\n\n'+ev.text+'\n\n'+s.slice(base+ev.end)
 })
 ev.data.id=newId21
 this.persist?.()
 }
 if(ev&&!history(splitDoc(await v.read(source)).body).some(e=>e.data.id===ev.data.id))throw Error('O registro mudou. Reabra a anotação.')
 m.eventId=ev?.data.id||null
 }
 }
 }
 const added9810=work&&!f&&!log&&!this.addEdition700?newFields9810(m):[]
 if(work&&!f&&!m.phExample161)fillEdition230(m)
 if(work&&series(m.format)&&!f&&!m.phExample161){
 const data=await episodes174(m)
 apply174(m,data)
 if(m.status===states[1])m.position=m.total
 }
 themeEdit30?.save(m)
 if(!f&&(work||k==='collection'))m.addedAt360=Date.now()
 if(work&&!log){
  const before=f?splitDoc(src).m:null,at=m.ratedAt625||Date.now()
  next=appendHistory450(next,ratingLines450(before,m,at,log||!f?next:null))
 }
 if(editionFields700)for(const [name,input] of editionFields700)if(input.value.trim())m[name]=input.value.trim();else delete m[name]
 if(work&&f&&m.work700)validateEdits700(m,splitDoc(src).m)
 if(work||k==='collection'){
  const previous=f?splitDoc(src).m:null
  const invalid=work&&violations981(m,date(),previous)[0]
  if(invalid)throw Error(invalid.message)
  await checkEntry981(core,m,f,previous,this.addEdition700)
 }
 let raw=writeDoc(m,next)
 if(k==='collection'&&f&&body.value===doc.body.trimEnd()){
 const tail=src.replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/,'')
 raw=raw.slice(0,raw.indexOf('\n---\n')+5)+tail.replace(/^(\s*# )[^\r\n]*/,(_,prefix)=>prefix+m.title)
 }
 if(f){
 if(k!=='collection'||!await save501(core,f,src,raw))await v.process(f,s=>{if(s!==src)throw Error('O arquivo mudou. Reabra o editor.');return raw});
 if(!log&&t&&t!==previous671)await syncPage671(this.app,f,t)
 }else{
 const folder=work?'Obras':k==='collection'?'Coleções':'Diário/_Annotations';
 for(const dir of folder.includes('/')?['Diário',folder]:[folder]){
 if(!v.getAbstractFileByPath(dir)&&!await v.adapter?.exists?.(dir))await v.createFolder(dir)
 }
 const stem=folder+'/'+(clean(t)||d+' '+(labelType[diaryType176?.value]||noun))+(work&&clean(m.volume)?' - '+clean(m.volume):'');
 let path=stem+'.md',n=2;
 while(v.getAbstractFileByPath(path))path=stem+' ('+(n++)+').md';
 target=this.addEdition700?await createEdition700(core,this.addEdition700,path,m,raw):await v.create(path,raw);
 if(added9810.length){
  createdFields9810(core,target.path,added9810)
  new Notice('Preenchido por ISBN · '+added9810.map(k=>labels988[k]).join(', '))
 }
 if(k==='collection')try{await adopt173(core,target,m)}catch(err){new Notice('Coleção criada. '+err.message)}
 }
let cropWarning176=''
try{await cover?.commit176?.()}catch(e){cropWarning176='Ficha salva sem aplicar o recorte. '+e.message}
if((work||k==='collection')&&(!f||originalCreator666!==m.creator))queue666(core,m)
if(canMark240&&partnerValue240)await partnerCreated240(core)
draft?.clear(); this.close();core.refresh();if(!f)await core.openNative(target);new Notice(cropWarning176||(log?'Histórico atualizado.':'Salvo.'));
 }catch(e){if(work)restore22(m,initial222);submit.disabled=false;new Notice(e.message)}finally{submit.disabled=false;paintPartner240()}
 },true);
 this.scope?.register(['Mod'],'Enter',()=>{submit.click();return false});
 painted9818?.()
 }catch(e){new Notice(e.message);this.close()}
 }
}
function phone29(){
 const p=require('obsidian').Platform
 return !!p?.isPhone&&!p.isTablet&&!(typeof navigator!=='undefined'&&(/iPad/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
}
function precise29(old,next){
 const iso=v=>String(v||'').trim().split('/').reverse().join('-')
 return /^\d{4}(-\d{2})?$/.test(iso(old))&&iso(next).startsWith(iso(old)+'-')&&validLaunch(iso(next))
}

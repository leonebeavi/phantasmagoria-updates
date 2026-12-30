// GitHub Sync · views observe only the synchronizer's public status.
// Interface semântica 8.1
const uiCSS810=`
.semanticUI810{display:grid;gap:9px;min-width:0;font-size:13px;line-height:1.5;overflow-wrap:anywhere;--mint810:var(--mint,#71bba8);--lilac810:#b58af9}
.semanticUI810 *{min-width:0;max-width:100%;box-sizing:border-box}
.semanticUI810 button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.semanticUI810 small,.semanticUI810 label>span{color:var(--text-muted);font-size:12px;line-height:1.45}
.semanticUI810 .flow810{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.semanticUI810 .flow810>label{flex:1 1 132px}
.semanticUI810 .flow810>input{flex:1 1 145px!important;width:auto!important}
.semanticUI810 label{display:grid;gap:4px}
.semanticUI810 :is(input,select,textarea){display:block;width:100%;margin:0}
.semanticUI810 textarea{min-height:64px;resize:vertical;color:var(--text-normal);font:inherit}
.semanticUI810 .actions810{justify-content:flex-end}
.semanticUI810 .actions810>strong{margin-right:auto;color:var(--mint810);font-weight:550}
.tagLibrary811{gap:12px;align-content:start}
.tagLibrary811 .tagBar811 select.axis940,.modal .tagPanel811 .tagFind811 select.axis940{width:auto!important;max-width:100%!important;min-width:0!important;font-size:13px!important;align-self:center;line-height:1.25;height:30px!important;border-radius:6px}
.modal .tagPanel811 .tagFind811:has(select.axis940),.tagLibrary811 .tagBar811:has(select.axis940){flex-wrap:wrap}
@container(max-width:520px){.tagLibrary811 .tagBar811 select.axis940{grid-column:1/-1;width:100%!important}}
.tagLibrary811 .tagBar811{display:flex;align-items:stretch;gap:6px;min-width:0}
.tagLibrary811 .tagBar811 input{flex:1 1 126px!important;width:0!important;min-width:0!important;font-size:13px!important}
.ph-home .tagBar811 button.pd-control,.ph-util618 .semanticUI810 button.pd-control{
 display:inline-flex!important;align-items:center;justify-content:center;gap:5px;white-space:nowrap;line-height:1.35;
 min-height:30px!important;height:auto!important;border-radius:6px!important;font-size:12px!important;
 transition:color .16s,border-color .16s,background-color .16s}
.ph-home .tagBar811 button.pd-control{padding:3px 9px!important;flex:none}
.ph-home .tagBar811 button.pd-control[aria-labelledby]{width:31px!important;padding:0!important}
.semanticUI810 .glyph520{display:inline-flex;align-items:center;flex:none}
.semanticUI810 .glyph520 svg{width:14px!important;height:14px!important;stroke-width:1.7}
.ph-home .tagBar811 button:first-of-type .glyph520{color:var(--mint810)}
.ph-home .tagBar811 button:nth-of-type(2) .glyph520{color:var(--lilac810)}
.ph-home.ph-home .ph-tiles.tagGrid811,.semanticUI810 .index810{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px;align-content:start}
.tagGrid811>small{grid-column:1/-1;text-align:center;padding:12px}
.ph-home.ph-home .tagGrid811 button.tagCard811,.semanticUI810 .index810 button.word810{
 display:flex!important;align-items:center;justify-content:space-between;gap:6px;text-align:left;
 min-width:0!important;max-width:100%!important;width:100%!important;height:auto!important;min-height:38px!important;
 border:1px solid var(--line,var(--background-modifier-border))!important;border-radius:6px!important;box-shadow:none!important;
 padding:8px 10px!important;margin:0!important;background:transparent!important;white-space:normal!important;
 color:var(--ink,var(--text-normal))!important;-webkit-text-fill-color:currentColor!important;cursor:pointer;
 transition:color .16s,background-color .16s,border-color .16s}
.ph-home.ph-home .tagGrid811 .tagCard811 strong,.semanticUI810 .index810 button.word810>span{
 font:500 12.5px/1.35 var(--font-interface,system-ui)!important;white-space:normal!important;
 overflow:visible!important;overflow-wrap:anywhere;text-wrap:balance;color:inherit!important}
.ph-home.ph-home .tagGrid811 .tagCard811 small,.semanticUI810 .index810 button.word810 small{
 color:var(--dim,var(--text-muted))!important;-webkit-text-fill-color:currentColor!important;
 font-size:11.5px!important;line-height:1.3;font-weight:400!important;font-variant-numeric:tabular-nums;flex:none}
.ph-home.ph-home .tagGrid811 button.tagCard811:is(:focus-visible,:active),.semanticUI810 .index810 button.word810:is(:focus-visible,:active){
 color:var(--lilac810)!important;border-color:var(--lilac810)!important;background:#b58af914!important}
@media(hover:hover){
 .ph-home.ph-home .tagGrid811 button.tagCard811:hover,.semanticUI810 .index810 button.word810:hover,.ph-home.ph-home .tagBar811 button.pd-control:hover{
  color:var(--lilac810)!important;border-color:#9977c8!important;background:#b58af912!important}
}
.ph-home.ph-home .tagGrid811 button.tagCard811:is(:hover,:focus-visible,:active) small,.semanticUI810 .index810 button.word810:is(:hover,:focus-visible,:active) small{color:inherit!important}
@container(max-width:510px){
 .ph-home.ph-home .ph-tiles.tagGrid811,.semanticUI810 .index810{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .tagLibrary811 .tagBar811{display:grid;grid-template-columns:1fr 1fr auto}
 .tagLibrary811 .tagBar811:not(:has(>button[aria-labelledby])){grid-template-columns:1fr 1fr}
 .tagLibrary811 .tagBar811 input{grid-column:1/-1;width:100%!important}
}
@container(max-width:305px){
 .ph-home.ph-home .ph-tiles.tagGrid811,.semanticUI810 .index810{grid-template-columns:1fr!important}
 .tagLibrary811 .tagBar811 .glyph520:not(button[aria-labelledby] *){display:none}
}
.semanticUI810 .picker810{max-height:min(44dvh,420px);overflow-y:auto;overscroll-behavior:contain}
.ph-home .stats31 .tagCloud812{grid-template-columns:minmax(0,1fr);gap:6px}
.ph-home .stats31 .tagCloud812>h4{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ph-home .stats31 .cloudCanvas812{position:relative;width:100%;min-width:0;isolation:isolate}
.ph-home.ph-home .stats31 .tagCloud812 button:is(.cloudList812,.cloudWord812){
 appearance:none!important;display:inline-flex!important;align-items:center;justify-content:center;
 border:0!important;background:transparent!important;box-shadow:none!important;border-radius:4px!important;
 -webkit-text-fill-color:currentColor!important;margin:0!important;min-width:0!important;cursor:pointer!important;
 touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:color .16s,background-color .16s}
.ph-home.ph-home .stats31 .tagCloud812 button.cloudList812{
 width:30px!important;min-height:30px!important;height:30px!important;padding:5px!important;color:var(--text-muted)!important}
.ph-home .stats31 .cloudList812 svg{width:17px;height:17px;stroke-width:1.65}
.ph-home.ph-home .stats31 .tagCloud812 button.cloudWord812{
 position:absolute!important;visibility:hidden;box-sizing:border-box!important;
 font-family:var(--font-interface,system-ui)!important;font-size:var(--size812)!important;
 font-weight:var(--weight812)!important;line-height:1.12!important;
 padding:1px 3px!important;letter-spacing:normal!important;text-transform:none!important;
 width:max-content!important;max-width:calc(100% - 10px)!important;height:auto!important;min-height:24px!important;
 text-align:center!important;text-wrap:balance;white-space:normal!important;overflow-wrap:anywhere;
 color:var(--ink812)!important;transform:translate(-50%,-50%) rotate(var(--rotation812,0deg))!important}
.ph-home.ph-home .stats31 .tagCloud812 button:is(.cloudList812,.cloudWord812):is(:active,:focus-visible){
 background:var(--background-modifier-hover)!important;color:var(--ink812,#b58af9)!important;outline:1px solid var(--ink812,#b58af9)!important}
@media(hover:hover){
 .ph-home.ph-home .stats31 .tagCloud812 button:is(.cloudList812,.cloudWord812):hover{
  color:var(--ink812,#b58af9)!important;background:var(--background-modifier-hover)!important}}
@media(prefers-reduced-motion:reduce){.ph-home .stats31 .tagCloud812 button{transition:none!important}}
.modal.cloudRanking812 .semanticUI810 .index810{grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-auto-rows:max-content;max-height:58dvh;padding:1px 5px 2px 1px}
.modal.cloudRanking812 .index810 small:only-child{grid-column:1/-1}
@media(max-width:475px){.modal.cloudRanking812 .semanticUI810 .index810{grid-template-columns:1fr!important}}
.modal.tagDetail811 .modal-title .tagAlias813{font-size:12px;line-height:1.3;color:var(--text-muted);font-style:italic;font-weight:400;white-space:normal;overflow-wrap:anywhere;margin-inline-start:10px}
.modal.tagDetail811 .tagAbout811{font-size:13px;line-height:1.42;flex:1 1 240px}
.modal.tagDetail811 .tagActions811{gap:6px 12px;justify-content:space-between}
.modal.tagDetail811 .tagButtons813{gap:5px;flex-wrap:wrap}
.modal.tagDetail811 .tagButtons813 button.pd-control{min-height:30px!important;padding:4px 7px!important}
.modal .tagLinks813{max-height:62dvh;overflow:auto;overscroll-behavior:contain;gap:6px}
.modal .tagRelation813{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap}
.modal .tagRelation813 small{flex:1 1 205px;line-height:1.4}
.modal .tagRelation813 button.pd-control{color:var(--lilac810)!important}
.modal.tagDetail811 .statDrillList31{grid-auto-rows:max-content;max-height:48dvh;padding:1px;overscroll-behavior:contain}
.modal .semanticUI810{gap:10px}
.modal .semanticUI810 .actions810{border-top:1px solid var(--background-modifier-border);padding-top:10px;margin-top:1px}
.modal .semanticUI810 .relation810{display:grid;gap:6px;padding-block:8px;border-top:1px solid var(--background-modifier-border)}
.modal .semanticUI810 .relation810 .flow810{align-items:flex-end}
.modal .semanticUI810 .relation810 .flow810 label:first-child{flex-grow:.5}
.modal .semanticUI810 .flow810 .ph-selected{--tone618:#71bba8}
.modal .semanticUI810 .segments811{display:grid;grid-template-columns:1fr 1fr;gap:5px}
.modal .semanticUI810 .segments811 button:is([aria-pressed=true],:enabled:hover,:focus-visible){border-color:var(--mint810)!important;background:#71bba811!important;color:var(--mint810)!important}
.modal .semanticUI810 :is(input,textarea,select):not([type=checkbox]){font-size:13px!important;box-shadow:none!important}
.modal .semanticUI810 :is(input,textarea,select):not([type=checkbox]):focus{outline:none!important;border-color:var(--mint810)!important}
.modal .semanticUI810 .proposal811{display:grid;grid-auto-rows:max-content;gap:5px;max-height:min(44dvh,440px);overflow:auto;overscroll-behavior:contain}
.modal .semanticUI810 .proposal811>label,.modal .semanticUI810 .proposal811>div,.modal .semanticUI810 .undoList811>div{border:1px solid var(--background-modifier-border);border-radius:6px;padding:8px 10px}
.modal .semanticUI810 .proposal811>label{cursor:pointer}
.modal .semanticUI810 .proposal811>label:has(:checked){border-color:#71bba865;background:#71bba808}
.modal .semanticUI810 .proposal811>label:is(:hover,:focus-within) strong{color:#b58af9!important}
.modal .semanticUI810 .proposal811>label:is(:hover,:focus-within){border-color:#b58af9;background:#b58af910}
.modal .semanticUI810 .proposal811 strong{font-size:13px;font-weight:550}
.modal .semanticUI810 .undoList811{display:grid;grid-auto-rows:max-content;gap:5px}
@media(pointer:coarse){.semanticUI810 :is(button.pd-control,button.word810){min-height:34px!important}}
@media(prefers-reduced-motion:reduce){.semanticUI810 *{transition:none!important}}
.cloudDetail811 .cloudMeta811 strong{font-weight:500;color:var(--mint810);margin-right:auto}
.modal.cloudDetail811 .index810{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.modal.cloudDetail811 .index810 button.word810:last-child:nth-child(odd){grid-column:1/-1}
@media(max-width:460px){.modal.cloudDetail811 .index810{grid-template-columns:1fr!important}}
.tagCard811:focus-visible,.semanticUI810 button.word810:focus-visible{outline:1px solid var(--lilac810);outline-offset:-2px}
`
// 9.4 · Dimensões de descoberta. Projeção para navegação, sem novos
// campos no Sync. O ID e os vínculos canônicos continuam na origem.
// Dimensões de descoberta. O ID estável tem prioridade. O nome também
// resolve cópias locais, importações antigas e sinônimos. Cada linha é ID + nome.
const tagAxes940=new Map(),tagAxesById941=new Map()
for(const [axis,entries] of Object.entries({
  'Ambientação':[
    "t896074156e6a25e9 Academia Militar",
    "tf330ebe445e593bb Ambientação Hospitalar",
    "t4cae3a76b67946ed Ambiente Escolar",
    "tea99e681171e59a5 Ambiente Prisional",
    "t227416c2ef5094d1 Ambiente Rural",
    "tabfbe44e3525cf6c Ambiente Universitário",
    "t7f16faa2c458abe5 Bastidores da Televisão",
    "t6f22b5a78a6294cc Bastidores do Cinema",
    "td9cab61cc26df50d Cabana Isolada",
    "tf3529c15c7f9f1cd Casa assombrada",
    "t62e55743d0ace080 Castelo",
    "t8878c438d41daaa1 Cidade em Ruínas",
    "t59c45cdbb44ec806 Cidade Pequena",
    "tbd5247bf4d4fa759 Circo",
    "t5a62c772464f6c57 Comunidade fechada",
    "tebba2ff93fe66821 Comunidade Rural",
    "t2024dd2d0d35b796 Confinamento",
    "tcc42d9ef04eb2927 Cultura samurai",
    "t170733cf35a6e0d9 Deserto",
    "t1529ee956631c349 Era Vitoriana",
    "t28914f500d9098d9 Espaços Impossíveis",
    "tb3c35b2dbd4dcdc3 Espaços Liminares",
    "t4eccea37c98378cb Estação de Pesquisa",
    "t4516b2951fd0e10c Estação Espacial",
    "t6f08992a3f16da69 Floresta",
    "t13b853e6e0ba5bb2 Fundo do Mar",
    "t4237168b5d4294ed Futuro Distante",
    "t9cd5de7a1b8647b4 Hotel Isolado",
    "t7d2786dbd7884371 Idade Média",
    "taa87524eda7388e4 Ilha Isolada",
    "t2ee5fb9c00464e95 Instituição Psiquiátrica",
    "tfb5512f305a18dd7 Internato",
    "te9217bf2a4696d4f Inverno",
    "t1d06eefbe94cecb3 Inverno Rigoroso",
    "t4d758a50281944f1 Japão Feudal",
    "tbc59e2d5b201c2e5 Jornada Fluvial",
    "t39f9c2b07816e6ee Jornada Marítima",
    "t3d56c92ad5db1860 Mansão Isolada",
    "t4b22fe0bbc8183a4 Megaestruturas",
    "t3682bbedec3aa0a2 Motel",
    "tec3506bcb33e8dd2 Mundo da Moda",
    "t66fce01d0e383a46 Mundo Subterrâneo",
    "td768e77bc1357fc0 Mundos paralelos",
    "td50f160df08cf31e Natal",
    "t704508c2d51f99c5 Natureza hostil",
    "t2bbaa583a45e47a8 Pós-Apocalipse",
    "taf4f6bdc88b86bad Primeira Guerra Mundial",
    "taf4186c226fcc7fe Primeira República",
    "teb4d75c3484ba890 Realidade virtual",
    "t06ce2fe9c4d51ed0 Regiões Polares",
    "t5864287ab0bf3b6e Renascimento",
    "t8e7fcf22173aac41 Revolução Francesa",
    "te90f53a208c11e2f Ruínas e civilizações perdidas",
    "tf868826173b3ed82 São Paulo",
    "tc0e5f9686098032d Segunda Guerra Mundial",
    "t057d56838c761edc Subúrbio Estadunidense",
    "t7734c08ba51ed06b Viagem espacial",
    "t02d74389364d7cc1 Vida de Escritório",
    "te9ce4b88b0ebfdc4 Vikings",
    "tecc62b6bb236c300 Vizinhança",
  ],
  'Assuntos':[
    "tdab786c2a4f392ab Abolicionismo",
    "taed49f0eb088bcfc Agência feminina",
    "t861a147011c1485d Análise Cinematográfica",
    "tbb62b879fcbd53cd Animação Japonesa",
    "tc954523fccd554a1 Antimilitarismo",
    "t80df3751c92a4c30 Arquitetura e espaço",
    "t2c37d8951c16ddfa Arte e Crime",
    "tdddf8a2e766edf62 Artes visuais",
    "tefce0cf9f031d06d Autonomia corporal",
    "t262ecb70d1791ff3 Autoritarismo",
    "t868668db531cf286 Aviação",
    "t5278dfec5073b95e Boemia",
    "t790fef4e93c5ed68 Casos Clínicos",
    "t50aaca86a17abc62 Censura",
    "t63f644f99f488982 Charlatanismo",
    "t55e534db308b5a83 Cinema",
    "t96fdbef2b0c8988c Cirurgia",
    "t1616da49fd1571ec Cirurgia Plástica",
    "t0bb9261f9cb05a61 Colonialismo",
    "t3183615bbefc681f Comércio",
    "tac85486e9560002e Condicionamento Social",
    "t4d65a33cb51ea5e5 Consciência",
    "ta80bb97235e1f3a3 Consentimento",
    "tab036457c2da2706 Consumismo",
    "t8742e98cc65dfbd2 Contracultura",
    "t99c7155c0d3bbcb5 Controle Social",
    "t2e997c1847248c1a Corrupção Institucional",
    "ted86b12c68703605 Corrupção Política",
    "t7f3b31dd605af9e9 Criação artística",
    "t19dbe8e454b52373 Crime organizado",
    "t7d09c304ced7de83 Crise de fé",
    "t5f9d825fa16c0e4c Crise ecológica",
    "taf0b9ed42acacfb2 Culinária",
    "tc55728d710b097f7 Dança",
    "tdb8a505767856de5 Desenho Erótico",
    "te037715e3b647e7c Desigualdade social",
    "t3deec4c0d8ee9934 Destino e livre-arbítrio",
    "t14f198c3e3dec735 Desumanização",
    "t74df5d1f49d1e40d Direitos dos Animais",
    "ta38cfad882bc8033 Educação Religiosa",
    "t9b6dde1857557482 Envelhecimento",
    "tc5cd31e830920160 Escravidão",
    "tfc4b208155793245 Estigma Social",
    "t61c312a764e99dc4 Estrelato",
    "tb879dc012a4b51ca Estudos de Gênero",
    "t01e6b731eacbfc7b Ética Científica",
    "t76391997e1f402d7 Ética médica",
    "taa5ee81229ad2669 Exclusão Social",
    "td87bdc1c5e07bc24 Exploração do Trabalho",
    "t0917333cfa5424a7 Expressionismo Alemão",
    "t96e8db146e90ec04 Fanatismo religioso",
    "tfdbe68efed44a905 Feminismo",
    "tf1cacd5314d659b8 Fotografia",
    "tbb2154274a92d55e Guerra",
    "t5973c83af054dce3 Hereditariedade",
    "t47eea30f949113ee História da medicina",
    "t55e76ffdc40ca55a História das Emoções",
    "t7511a296234ee865 História das Religiões",
    "t88a200784bfc27dc História do Cinema",
    "t05c64634d6de36ac História dos Jogos",
    "t53e78dcb53625c73 História social",
    "t421f4cf3444ac786 Honra e dever",
    "t323c905e1617d342 Identidade de gênero",
    "t1b0a978331183765 Identidade pessoal",
    "t23b8599852cbc6bf Jogos de interpretação de papéis",
    "teed733808afad6dc Justiça e punição",
    "tc97f19664af49cbd Linguagem e tradução",
    "t23b22b3fc06f4817 Literatura",
    "tc7b7b40879979283 Livros e Leitura",
    "t7324de08f59f9b8d Manipulação da Linguagem",
    "t7aada6d3d487ea90 Memória",
    "t206f3f78c2b3f48b Mercantilização do Corpo",
    "t1d976f181b3b4ce5 Mídia e espetáculo",
    "t5d2c804d8037fdd3 Mortalidade",
    "t3eb7b948e14a6dcb Música",
    "t87982a9c21add835 Nacionalismo",
    "teb95a1ad6e06e4bf Naturalismo",
    "ta6e3ff79f8f92537 Nazismo",
    "t1ad17b73bba13c71 Neurociência",
    "t991ef1db7272c905 Niilismo",
    "t5febf89ad63c2bf2 Opressão de gênero",
    "t248a996cc67a93ec Padrões de beleza",
    "t83f4ab3ebb48f47e Pintura",
    "t86667a0a592992ed Plágio",
    "t7aafaa327fb31459 Pobreza",
    "t8ef0c57edbf7c1bd Poder religioso",
    "tec33ab854a5164bd Puritanismo",
    "t273df97f63b2c8b7 Racismo",
    "t91234401e625db12 Racismo Institucional",
    "tc6ca89a540e1a66e Relação com a natureza",
    "t5926a184e6e195be Representação Trans",
    "t933386f5ef89b99f Repressão cultural",
    "t8cd0d5a7b309899b Repressão Religiosa",
    "taa963fef6511af2a Resistência política",
    "tde8da733407e1b54 Responsabilidade do Criador",
    "tff79b887bec8f3f8 Rock",
    "ta8793003befaf08c Saúde Pública",
    "td0a37bfa86f0f046 Teatro",
    "ta41aec09c9ea0e6a Tecnologia e sociedade",
    "t4ed3505c3f378461 Trabalho Doméstico",
    "t7c5b40582a617abb Trabalho e Vocação",
    "taa06d38689a8e20d Trabalho Precário",
    "tb8ee349937e5c0b7 Transumanismo",
    "tfe7e7682eac59d4a Ultrarromantismo",
    "t35624cb6e1589c0c Vida Profissional",
    "tc55bf3e20331c9b7 Vigilância",
    "t2479c69acca8010b Xadrez",
    "t47144154c7ab1b5f Xenofobia",
  ],
  'Atmosfera':[
    "t71e633bbddc5e935 Absurdo",
    "t70caa02405d69adb Atmosfera Opressiva",
    "te53854a9b466fbdb Claustrofóbico",
    "t05e084409dc72878 Contemplativo",
    "t42973dc97c7ef70a Contraste entre Inocência e Horror",
    "tdf4f2b32c2e7a7f1 Decadência",
    "tb4e32213eb91d2a6 Desolador",
    "t069279c98ca36f7a Humor Ácido",
    "tfd51b94647555732 Humor Negro",
    "t95db379024654356 Humor Surreal",
    "t71b95e7cc25a16e3 Introspectivo",
    "t74158e2b6a60196a Magia Cotidiana",
    "ta49c5b85640bc851 Melancólico",
    "t7f18f064b3a7251c Paranoia",
    "tfc77a17bcb569723 Psicodélico",
    "t1825b0573b180b46 Surreal",
    "- Onírico",
  ],
  'Conteúdo':[
    "t9801c4e7695cc992 Abuso psicológico",
    "tb0f331750034a1df BDSM",
    "tcdd640ef84f213fb Bullying",
    "t4257225af35150d2 Canibalismo",
    "t1a81e13f369001c2 Controle Reprodutivo",
    "t90b7c1ad08e3182e Culpa do Sobrevivente",
    "t734464b547587e99 Dependência",
    "t02d14a4243ccaa46 Depressão",
    "t7e424800f9c6a73a Doença",
    "t6e1ff84f60013285 Doença Terminal",
    "te8013365cdb1f545 Envenenamento",
    "t9d72f8437a4ff9da Erotismo grotesco",
    "t19a6f2fb1e29cf74 Esgotamento Profissional",
    "t11bb6daa8e739e9c Fetichismo",
    "tfcf9b7858dc6c285 Gore",
    "tea1c2ece26227610 Maus-Tratos na Infância",
    "t1e1fc50ccffd0fab Pena de Morte",
    "t8fb6929ad139ae4f Recuperação Após Abuso",
    "t7d3fb37260069d54 Recuperação Após Trauma",
    "tc66007441eb0e51f Repulsa e tabu",
    "t607668678ab58846 Sexo Explícito",
    "tf79673f58bb85ac0 Sexo na Maturidade",
    "ta65bce13ed0f321b Sofrimento psíquico",
    "tf5619d912f465908 Tabus Sexuais",
    "t25ef9c2add31f204 Tortura",
    "t1056e8ac2b094907 Trabalho sexual",
    "t67e5278b8d3575c9 Trauma",
    "t4936302b99544d72 Trauma Coletivo",
    "ta29c7dbf29fb1977 Trauma de Guerra",
    "tda229a6d0071f876 Violência coletiva",
    "t4f92f8aa3346c5fe Violência de gênero",
    "t1192d896ad7ce6a9 Violência doméstica",
    "t9dbcc5625f213e54 Violência Gráfica",
    "t362a04bf71c7e053 Violência sexual",
    "tf1c746d11cd5196d Violência Urbana",
    "td58abc183255c01b Voyeurismo",
  ],
  'Elementos':[
    "tfc36e4290235ac8e Alienação",
    "t672003d0cd8d25a8 Alquimia",
    "t121074ba4544f157 Ambiguidade de Gênero",
    "t885f548c0ce1458e Ameaça nuclear",
    "t28f82571eb614d67 Anjos",
    "tc0f4ba6b78a67818 Arma Biológica",
    "ta0fe5039c5218cc7 Assombração",
    "tdd8a590862c2fa16 Baleias",
    "tedb7121aa675e1ba Bestiário",
    "tbd17e0ff9a0c33ad Bonecas Sinistras",
    "t6a9ba0a30f0efa68 Bruxaria",
    "t6b241d6c7b456a53 Burocracia Absurda",
    "t11d7d517e3b22a4c Caça",
    "t1ab00592c5cfcbe9 Castas",
    "tafdd83b46036ef7a Clonagem",
    "tfb9da9b9693d124c Combate Aéreo",
    "t092b2e0dd1f69dcc Contágio",
    "tdd82279347fbf0ec Corrupção Moral",
    "tec6db51391307e09 Culpa",
    "t7d9640c7827744e7 Cultos e seitas",
    "tbd4ec099eab27d5d Deficiência Auditiva",
    "t9839e942222444e6 Demônios",
    "tfd972c79a3da1954 Demonologia",
    "t6c8655b4ca18d053 Desastre Nuclear",
    "t773cd2c085001b35 Deslocamento",
    "tee693abd8322d92e Dinossauros",
    "tf97ec2d65b90f7c5 Divindades",
    "t9a62291a36fee2fe Dragões",
    "t8e3f6eb09d9ce89c Escapismo",
    "te6162761181715eb Espíritos-Raposa",
    "t246501ddfac19f00 Exílio",
    "t565a454f77f2d147 Exorcismo",
    "tde329d6c84651799 Experiência espiritual",
    "t82f4d22346f7fb38 Experiência queer",
    "tcf8dfe2eef973364 Experimentação biológica",
    "t1dd00b1a49713850 Fanzines",
    "t2712bd5a1e677c46 Forças da feitiçaria",
    "tc1a0c696b5aa07ac Heroísmo",
    "t978aa4664660db31 Histeria coletiva",
    "tc5ea62d908356199 Imaginação erótica",
    "t711b6dc0a4b8b0aa Imortalidade",
    "td207e4b22d89bbff Insetos",
    "t3bb3af78adfe28b7 Inteligência artificial",
    "te25ccfb0e3a13fc0 Isolamento",
    "td5f6a2d78bc9b73a Julgamento",
    "t33cfcd0887cc3b2b Ku Klux Klan",
    "t6af31c766e858bae Licantropia",
    "t0d3eb38450ea197b Luta marcial",
    "t721addf298b57389 Luto",
    "t986576d6897f901c Máfia",
    "t02e6fd37a490a964 Magia com Regras",
    "tb6dbd8cd884c62b7 Magia Linguística",
    "t5a7c2b989b8ca2ef Maldições",
    "tbc62cb1870543c9f Marionetes",
    "t272e2cccfc3f553c Megacorporações",
    "t3e5f82e318ffeaae Mergulho",
    "tcf8a0c01622e0675 Monstruosidade",
    "tb7ac6d1baa3de2ff Mortos-vivos",
    "t1aa1049b47f3de3a Objetos Mágicos",
    "t1384bfd75399eb23 Obsessão",
    "tdd8d2e83a1005dd2 Ocultismo",
    "t2e8259519e444e5f Parasitismo",
    "t96a190121aec3f35 Perfeccionismo",
    "td27a8958125c94dc Performance",
    "t34e2482f5daaf210 Poderes Psíquicos",
    "t2239bcb51ddeb79c Próteses Cibernéticas",
    "te3ac2524e40df616 Próteses Mecânicas",
    "tce12d9800e2eea3d Revolução",
    "t105b6ca2b9ad36c2 Rituais",
    "t8d5ff1c49f0fe8ec Seca",
    "t6653614af4e25dd6 Sereias",
    "tab9853982d270064 Sobrevivência",
    "ta3b221e015a9d800 Solidão",
    "t8e39cc83a5f2b02a Superpoderes",
    "te70f5261d20b8c25 Trens",
    "t9617197b3888438d Utopia",
    "t4fb067a17844232b Vampirismo",
    "t0720385007d7a910 Vida após a morte",
    "tf8fa839c55a67615 Vida extraterrestre",
    "t1870b4389e521155 Yakuza",
    "t6b4360192377348a Yokai",
  ],
  'Experiência':[
    "t5248232cb6d2f15e Adaptação de Filme",
    "t89e85da51fd664a6 Alegoria Social",
    "t8236ac3a28f5b12d Alta Dificuldade",
    "t86c3d62374dd5c00 Alto Contraste",
    "t8f533dbacb3b6a4c Ambiguidade entre Real e Imaginário",
    "tc8c3f11adce6165d Ambiguidade Moral",
    "tf8f79fc1fc06815e Ambiguidade Narrativa",
    "t15d80f75bd58af9c Animação em Pixel Art",
    "t0e6be16c92ded9ab Animação em Stop Motion",
    "teb6fa13b1ea74176 Antologia",
    "t07bba7ef3cff574f Aquarela",
    "tca14c8bc5ffa57e1 Arte Desenhada à Mão",
    "ta1fa1273f75f0c24 Arte Detalhada",
    "t76f6a7bac7148550 Arte Expressionista",
    "tb193eb70b742bc0c Arte Realista",
    "tba0e604b6c6a9993 Biografia Dramatizada",
    "t4329c017a02649ef Capítulos Curtos",
    "tbd2e20afee85cb5e Coleção de Ilustrações",
    "t8a61ee8400f8ebbf Confronto Estratégico",
    "t6f69302767dfb14b Contos Interligados",
    "t5155dc0fa5bb3cde Cor Expressiva",
    "tbadad46cbe7b6170 Cor Seletiva",
    "t7ee86c3bfbba14ab Dedução",
    "t2d0d8e4c977b156e Diário Íntimo",
    "t5a617891a88bcd17 Dilemas Morais",
    "t4569fe608d9d95f6 Distanciamento Emocional",
    "tc8fa9186719c65d5 Enigmas visuais",
    "ta00940f1da0966d8 Ensaio Gráfico",
    "t522f5c6ce7b3d091 Escrita Autobiográfica",
    "t7726c3d24d38fd1d Escrita Confessional",
    "t3dca2c2feaedc411 Espaço Único",
    "t641b1d0b63c60335 Estética Barroca",
    "tc19e058955c77acc Estética de Cinema Clássico",
    "t05a7bfb8ae4d2179 Estética de Desenho Animado",
    "tef35de713765e015 Estética de Quadrinhos",
    "td416588af67cb189 Estética Publicitária",
    "tae66d528a22c3170 Estética Retrô",
    "ta9b391754285ee9c Estrutura Cíclica",
    "tb5af8df14762d735 Experimentação gráfica",
    "tdf64d325e10b1fac Experimentação visual",
    "t6ae5e4f95963905a Falso Documentário",
    "teedbfcd6c06eaa6a Ficção Baseada em Fatos",
    "t593771a78140c147 Fluxo de Consciência",
    "t0691369b9c839752 Found Footage",
    "t0d864f2863334084 Gravura por Raspagem",
    "ted94c8521359dbf3 História Oral",
    "t1d372592b7c5302d Homenagem Literária",
    "t9033344ec5d9add2 Imaginário onírico",
    "ta84b4d4d05f19a8f Infância",
    "t663355124a638a64 Insólito cotidiano",
    "t6eaf62c91babce89 Intertextualidade",
    "t7c124abe6b8888fb Investigação Documental",
    "t6e6968e86dd0399e Jogos de Linguagem",
    "t2dae327af03b0f90 Literatura Ergódica",
    "t9d117e1068c460c0 Memórias Autobiográficas",
    "t355f37d9447571bd Metaficção",
    "t13ba1c4521855457 Mistério Interativo",
    "tcbef8dd2679bddc6 Monólogo Dramático",
    "t12194c3c5a3558c4 Monólogo Interior",
    "t49530f9a79425d41 Múltiplas Perspectivas",
    "t710cb475a811f442 Musical",
    "t03774c81faf3e3d9 Narrador Intrusivo",
    "ta296c669a5f483c0 Narrador Não Confiável",
    "t0f1a759d027ad8db Narrador Não Humano",
    "tf8a0cb7c4b7b1fbf Narrador Observador",
    "t5db43128b472e2ef Narrador sem Gênero Definido",
    "t678d90aafe490647 Narrativa Ambiental",
    "t9585710d7c95d82a Narrativa Coral",
    "t9cda5959c7df01bb Narrativa de Estrada",
    "teced275910145d31 Narrativa em Vinhetas",
    "t098b265bedb3a5f2 Narrativa Encaixada",
    "t97391d9f2e6b166f Narrativa Episódica",
    "ta12b6635d4db5c13 Narrativa Epistolar",
    "tee9c9bd1d6db13bf Narrativa Fragmentada",
    "t23c75367eb04c95f Narrativa Não Linear",
    "t04a1b1f8ae28c293 Narrativa Ramificada",
    "tef5ed9d18e6639b9 Narrativa sem Palavras",
    "td110fcc239b396f3 Narrativas Paralelas",
    "t348e371c34e27716 Obra de Referência",
    "taa3ab18a18209454 Percepção instável",
    "t55414c6950fadd16 Ponto de Vista do Agressor",
    "tbdd814173e3d7ba5 Ponto de Vista do Assassino",
    "tbf6c65b2991dc2c1 Poucos Diálogos",
    "t85ee37d0e86831be Primeira Pessoa nos Jogos",
    "t42243b1b892edb3e Processo Criativo",
    "te4b097fef9c1aec6 Protagonismo Coletivo",
    "tbd3dab323b231807 Releitura literária",
    "t2c043cfbec44d31f Resolução de Problemas",
    "t3c207d091d927859 Ritmo Gradual",
    "tfeddb7863c68410e Ritmo Hipnótico",
    "tc488ddf33276f44d Ritmo Lento",
    "t0065e82a0d4a6360 Roteiro Cinematográfico",
    "t1ff9cad4b74e34fe Saga Familiar",
    "t15151b50ba29dae8 Sátira social",
    "t8d288b286bad9c74 Simbolismo",
    "t75047f1953b51305 Som Imersivo",
    "t387ff89383fbf61a Terror com Câmera Fixa",
    "t0c6dd07169a9dfe6 Testemunhos",
    "td8861e41366a8352 Um Único Dia",
  ],
  'Mecânicas':[
    "tc9fa1fac71478164 Alternância de Personagens",
    "ta10baaf29845b081 Campanhas Interligadas",
    "t05bef0f770d2ff47 Ciclos de Dia e Noite",
    "t33762a8c271e109d Combate por Turnos",
    "ta262374222a9c6cd Combate Tático",
    "tf5e7b18a9fd78cb8 Companheiros de Combate",
    "t6b7c64d8e20e47e7 Controle de Grupo",
    "t0db2b4076920ab5d Criação de Itens",
    "t6594c832ffd4d2ba Desmembramento Tático",
    "t3335938aaf5c2843 Escolhas com Consequências",
    "tbff678a21e26ecb3 Esquiva e Aparo",
    "t70be443cfae3e710 Exploração de Masmorras",
    "taa033bbff096af9b Exploração Não Linear",
    "td882fc98483ca108 Furtividade",
    "tb2291a50dcd9f809 Gerenciamento de Inventário",
    "t94c8c3828f1a885a Gestão de Recursos",
    "td25dacda78bd3879 Manipulação do Ambiente",
    "t7abdad9d2b82997d Multijogador Cooperativo",
    "t1f4e62351d2c30fd Múltiplos Finais",
    "t77a53721a4815783 Mundo Aberto",
    "tbd5c578b17c68502 Navegação Marítima",
    "t5ce8e9f9d9196580 Personalização de Personagens",
    "t186be6e6359ef809 Plataforma",
    "ta362921bc169eaa3 Progressão Persistente entre Jogos",
    "t19fc5f36a5c0f09e Progressão por Habilidades",
    "t2343069d47f59150 Quebra-Cabeças",
    "t34d253ead9bf1437 Relacionamentos Opcionais",
    "tf4e92b5648e1230b RPG em Grupo",
    "t9956b0928b2a4512 Sem Combate Direto",
    "t2d9a9c1d1e62d476 Tempo Limitado",
    "t2da8092aa52699ec Tiro em Terceira Pessoa",
  ],
  'Personagens':[
    "t65075fa3f7e30161 Animais Protagonistas",
    "t5d9f071eaf351fb7 Assassinos de Aluguel",
    "t11be3d669f99da57 Assassinos em série",
    "t4576266a945c6339 Cavaleiros Andantes",
    "t4602130832832795 Cavaleiros de Dragões",
    "t07cd2b3ebaab4b58 Companheiro Animal",
    "t082cf2f3e51e96e8 Detetives Particulares",
    "t1f6cf85dc565adc6 Escritores",
    "t11c963f85e18051f Franco-Atiradores",
    "t6b15aa695929cd84 Governantas",
    "ta456013cf395e499 Guarda-Costas",
    "t8c191fda3c2d1de1 Guerreiras",
    "td9315d1f81553098 Ninjas",
    "t17d59a101b5af173 Órfãos",
    "tfa8382562d7578bf Piratas",
    "t44be8d5a2f2b985b Princesas",
    "t8ac7d23142ebae39 Profissões Ligadas à Morte",
    "t32e0004dff6b8f52 Protagonismo Indígena",
    "t3b533a4cda556833 Protagonismo Trans",
    "t25253a4434d06d64 Protagonista com Deficiência",
    "t18a4fd21bb2baf90 Super-heróis",
  ],
  'Público':[
    "td9f705a1dd42e0bf Josei",
    "tb66fe0b7e16caa22 New Adult",
    "t220ed89a9fd9b076 Seinen",
    "tc33c6f00967730cf Shojo",
    "ta1d6917ab24132cb Shonen",
    "t375c26e8f843381b Young Adult",
  ],
  'Relações':[
    "t4c87f826c4cdee3c Abandono Amoroso",
    "t58bfe80b606d1670 Aliança entre Mulheres",
    "t04519af4a05c5d4d Amizade",
    "t2ee97dc0e729affe Amizade Feminina",
    "t3ec34ec06be367fe Amizade Masculina",
    "tcdd22854edde8c97 Amor e perda",
    "tfcc7dbd1b283364b Amor Idealizado",
    "t8c19049b2d188397 Amor Não Correspondido",
    "t62c2e1b1685422b3 Amor Obsessivo",
    "td4e1ff3104b6aab6 Atração Sáfica",
    "t4f396f233cb07800 Ciúme",
    "t76449c8d29f5c52c Conflito Geracional",
    "te42f485b924f7022 Conflito Ideológico",
    "td908256d166663d0 Crise conjugal",
    "t39bb239469bdd4fc Desejo transgressor",
    "tcfc9514498efd028 Diferença de Idade",
    "t4afd3543eb5fec73 Dupla Improvável",
    "t917b628346e84848 Família Disfuncional",
    "tfc30e9df2e6f4902 Grupo de Amigos",
    "t518c76c85d1ee790 Herança Familiar",
    "tbdbf83b15fbdef63 Homoerotismo",
    "tbb5cee38a951aa41 Infidelidade",
    "t7b4374d75bf34ac4 Intimidade afetiva",
    "t6d3f7b4156b6393b Irmandade",
    "t7d68ea42b2f518d6 Lealdade ao Mestre",
    "taf929e75411c7977 Manipulação do desejo",
    "te1c20049bc51e875 Manipulação Emocional",
    "tcde006f1f699aab1 Manipulação Psicológica",
    "t39cbab0fb676bc86 Maternidade",
    "t17c342871fc033f1 Maternidade Frustrada",
    "t3979384085b4e0b0 Mentoria",
    "t322b2b5f7231f668 Parentalidade",
    "t5e6555a31e2ee042 Paternidade",
    "t301635eda8cf4f1a Poder e desejo",
    "tcdfb8361c772cb80 Poliamor",
    "t2f3daabf7444698d Pressão Social",
    "ta49e9daaa4e199eb Protetor e Criança",
    "t128eaea9bf2a4c61 Relação entre Mãe e Filha",
    "t15aa5f5f819f0fa0 Relação entre Mãe e Filho",
    "t37961941b1a6fdea Repressão do desejo",
    "tb040fe85f3765823 Repressão Familiar",
    "t62657b0a82c402c5 Rivalidade",
    "t801432469ed21ccf Romance Adolescente",
    "tb3e8b3f38ed003d7 Romance entre Homens",
    "t89999b001acd48f5 Romance na Maturidade",
    "t52dd654642afd055 Romance Queer",
    "t7723dfa601e1e484 Romance Sáfico",
    "tadd34b539e78ac00 Romance Trágico",
    "t510237d5a2d915fc Segredos familiares",
    "t182ab855349fca61 Submissão Erótica",
    "ta269d8983a850613 Tensão Sexual",
    "t84f271ec50255d55 Trauma geracional",
    "tb2a30f5e11a2365a Vínculos familiares",
  ],
  'Subgênero':[
    "t13bb6577efe55a13 Anti-Western",
    "t3b3857ae1eb1d42a Aventura Aérea",
    "t3230592c751f9165 Biografia",
    "t494317a13fc9cd24 Boys’ Love",
    "t416325d3b242210c Comédia de Costumes",
    "tc0df44117ebe8e44 Comédia de Terror",
    "tcec7bc170206762a Comédia Romântica",
    "ta29b6facff77b259 Conto de Fadas Sombrio",
    "t7870ae2b643fdb9d Conto Filosófico",
    "tf3c8766f9ff39c6e Cyberpunk",
    "td93bdaf6f9253f7e Dark Academia",
    "td2d922885c4e1bee Divulgação Científica",
    "t162004c7a1bd9644 Drama de Época",
    "tdbe81fabb28d2c5c Drama Familiar",
    "t32e0c0844d74c48b Eco-Horror",
    "te131bd7dffd11d60 Ensaio Filosófico",
    "t6f16c2341d52f1bb Ensaio Literário",
    "ta1e17b7cb7185616 Ensaio Político",
    "teccf37b469468603 Espada e Feitiçaria",
    "tbb3b75321184635a Fantasia Científica",
    "tcd1de5fe064cea52 Fantasia de Portal",
    "tb0881a0b4f4aa241 Fantasia Épica",
    "tabed96f3a4645e03 Fantasia Heroica",
    "taa059295d050ea0a Fantasia Histórica",
    "t84a1445433d54525 Fantasia Militar",
    "t315b596e46a4b81f Fantasia Sombria",
    "tb4004c22045a1f0e Fantasia Urbana",
    "ta901815e9e517bf6 Faroeste",
    "t8d90b74634a4f995 Faroeste Contemporâneo",
    "t4a1463d07ea0e27d Ficção Científica Filosófica",
    "t6935b2af6b268f14 Ficção Científica Militar",
    "ta3732e37c8dde15e Ficção Científica Social",
    "t7cb9eea9e701dc8c Garotas Mágicas",
    "tbb6b33c75c067ef3 Gekiga",
    "t68349bae3f78f4bb Gótico Sulista",
    "tbe591caf94904e98 Hard-Boiled",
    "tef3fa76b1e34337d História Alternativa",
    "t60b55e29a912da77 Horror Adolescente",
    "t38452481165466e6 Horror Animal",
    "tbe7826bcef1ed8df Horror Botânico",
    "tc10774e2053aa0df Horror corporal",
    "t173f92ae02b8801d Horror cósmico",
    "ta7d975c830b7d848 Horror de Época",
    "t621673f94f8bd12e Horror de Expedição",
    "t2e90437db6f38431 Horror de Ficção Científica",
    "ta53e4c4f7c37760c Horror de Investigação",
    "tb03903fb83267642 Horror Doméstico",
    "t54c999cf7a539eb4 Horror Erótico",
    "t6a2ad8f42b1cedd3 Horror Escolar",
    "t7a020e8cd6772560 Horror folclórico",
    "t13c4e1120a10f871 Horror Gótico",
    "t003f11a498c2f736 Horror Médico",
    "t04f1492799ea8a05 Horror Psicológico",
    "tf5d98b9241ed7628 Horror Religioso",
    "t2492b1e01ce07bca Horror Rural",
    "t3099bf9723dcdfc3 Horror Sobrenatural",
    "t470278a872e82ed5 Horror Social",
    "t4575aca0a5f7213b Horror Urbano",
    "t218bbb67d83a9a30 Isekai",
    "tffa6822b513a6054 Kaiju",
    "t0405fd2f56012f21 Mecha",
    "t4e293cfaca99a0ee Metroidvania",
    "taca0ab15354d50d3 Neo-Noir",
    "t7ff40ebb6a520def Noir",
    "t545eaa2c641df053 Ópera Espacial",
    "ta18d3932cea2f03a Paródia",
    "t62fba010b1caee39 Poema Narrativo",
    "t699fab8b1c37e9bd Poesia de Protesto",
    "tdabe616e48921e34 Poesia Épica",
    "t3d7fbeb9ef38ff98 Policial",
    "te11c73bca042882d Realismo Mágico",
    "t8f4075fa94e53fbb Roguelite",
    "t62812cf97155476e Romance de Época",
    "td1a53feb8967b81e Romance de Formação",
    "t4a24954c49718608 Romance Gótico",
    "tb897ba6faa85edc4 Romance Paranormal",
    "t2928570e1a4f6461 Romance Picaresco",
    "t2f79b570d0a9c649 Romantasia",
    "t82c098381b83ad4f RPG de Ação",
    "t9125f2d43a05f2e6 Sátira Política",
    "t558324841dbed7ff Soulslike",
    "t9bfb0fb5dcc8e55f Steampunk",
    "t869218fb03cf2314 Survival Horror",
    "tb0dbcda786263073 Suspense de Ficção Científica",
    "t364f8fadee64f568 Suspense Doméstico",
    "t6c93c27569f5a8e8 Suspense Erótico",
    "t1d7d3b288e3297d5 Suspense Policial",
    "tf269081cfbd8997b Suspense Político",
    "t391e79b994420a47 Suspense Psicológico",
    "t15d4eccc1802ef63 Terror Tecnológico",
    "t36e02d4c85cb5e01 Thriller Científico",
    "tef7c04503d03957d Weird Fiction",
    "tb3d765ac254db9be Yuri",
  ],
  'Tradições':[
    "t685ad3e9e537781d Contos de fadas",
    "td9a13d336df7179d Folclore brasileiro",
    "t0c88c8556793ab0f Folclore Chinês",
    "t8263e0188975ccda Folclore Europeu",
    "t5dd9540a668af4a8 Folclore japonês",
    "t278fddea127f81f4 Folclore Mexicano",
    "tdbcfe31b8da781fa Folclore Sámi",
    "tb773d2e445b2d308 Lendas Urbanas",
    "tf272d396592aab39 Mitologia Grega",
    "tc85e5583c3c6f6ae Religiosidade Afro-Brasileira",
    "t14ce303c5ef09c6b Tradição Bíblica",
    "t929403356dc775f8 Tradição Oral",
  ],
  'Tropo':[
    "t1ae3fefc31619cb2 Amadurecimento",
    "t1387965f9266d77e Ameaça Implacável",
    "tad633a268217df6e Amor entre Classes",
    "t04d7e6a932209bf3 Amor interdito",
    "tfbb593bc045f4784 Andarilho Solitário",
    "t3e319a7b6846cb65 Anti-Herói",
    "t29cb10f205276a0e Aprendizado da magia",
    "t3e5a88b2c62de032 Arte Amaldiçoada",
    "t31280489d7816eef Ascensão e Queda",
    "ta41966d8f387ef5c Ascensão Social",
    "t70c804c528a96203 Battle Royale",
    "t03836186f8f65e92 Bonecos Assombrados",
    "t9633d78718669dc7 Busca de artefatos",
    "t687298d5cd3db0aa Caça a Monstros",
    "t13f0ba411794faaa Caça às Bruxas",
    "t679a55d9825666ee Caçadores de Vampiros",
    "tf31214d73f7792be Casamenteira",
    "t2e30294574f7c815 Casamento Arranjado",
    "tf7374df926cc95f1 Casamento por Interesse",
    "tc70dbb60bc7dd056 Chantagem",
    "ta63118a3bcf7cefa Ciclos temporais",
    "t1b08bb1d9d7d5787 Colapso social",
    "t9392bd4de376d3c8 Conspiração",
    "t9b912790ddfbf2b0 Conspiração Governamental",
    "tff47c61a1cfae0a6 Corrida Contra o Tempo",
    "t4073898f79e8d0d6 Corrupção pelo poder",
    "t8e1b97ed0019fd25 Criança Ameaçadora",
    "taed63c53317df93a Desaparecimento",
    "t54a540c74a5b4818 Descoberta Sexual",
    "ta8a4c628938ce700 Desconstrução do Heroísmo",
    "t521ffa244679ce81 Desejos com um Preço",
    "t4432b4e6297dedb4 Detetive Amador",
    "t571a296f7e5c7756 Dupla de Investigadores",
    "t347486e3d04123a7 Duplo",
    "t65f70b30bf10454b Enemies to Lovers",
    "t6650c553d4344f00 Enigma de Quarto Fechado",
    "t106a49ce1a61b3a8 Envelhecimento Invertido",
    "t506bfd7bfa3d67cb Espada Amaldiçoada",
    "t22449a866b60dc6e Expedição Científica",
    "teb4c8ee00720f129 Exploração do desconhecido",
    "te5a5e727561e5167 Família escolhida",
    "tfe86865eb2c57907 Famílias Rivais",
    "tff2e1a6a1b466663 Femme Fatale",
    "t12664dfedadbb201 Fim da inocência",
    "t013c915c173425a0 Fim do mundo",
    "tc9f264e6ba9cd2e9 Friends to Lovers",
    "t123ded6c52b30621 Golpes e assaltos",
    "t12bbec5477e03cc6 Harém",
    "t67a3477962838418 Infância ameaçada",
    "t6e6a57936cc830c7 Intriga política",
    "tb06b5dd8a545b005 Invasão Alienígena",
    "tf062ed143b45d0ff Invasão Domiciliar",
    "td1ad058930edd40e Investigação criminal",
    "tc1ffb78710654b64 Investigação Paranormal",
    "tbe9e1e05a653bd1a Jogos de morte",
    "ta0f4646f6f44e33b Jogos Psicológicos",
    "tc781152d8b59ad71 Jornada de Grupo",
    "t7cc1aeece3135633 Jornada de Resgate",
    "t5d74a67702e6b165 Miniaturização",
    "t0f94ee2986b43e9e Monstros como Protagonistas",
    "t6806799c795bec39 Motim",
    "tc9e377a0d9ec273b Objeto Amaldiçoado",
    "t853ef76dbd84d985 Pactos sobrenaturais",
    "tc6bd9f6b98c2848d Perseguição",
    "tfafcebb7d51f8949 Perseguição Obsessiva",
    "tcea22c5ac5572824 Possessão",
    "t0d0ab1b84e616be0 Primeiro Contato",
    "tc927ca933ddf748e Profecia",
    "tbdac60b8e4f25df7 Protagonista sem Memória",
    "t929f9b848dc89361 Protagonista Vulnerável",
    "t6339a2c6785d7059 Queima de Livros",
    "tefdcbc17a1a69190 Reanimação",
    "t4bd0c516d8b7b098 Rebelião Celestial",
    "t9552be2bec921776 Reconstrução da Memória",
    "tcafc6dc51b5210ce Redenção",
    "t9457129b2e360267 Reencarnação",
    "t903847e8f9670c63 Sacrifício",
    "t6da60863755ff2fd Segredos do passado",
    "t42bd8bddf1e8e9d0 Segunda Chance",
    "tc1a824ba2a9f4c5c Segunda Esposa",
    "tfbc5291754f8e2f7 Slow Burn",
    "t90406ba4056d2059 Torneio de Lutas",
    "tdb49c62599af4fcd Tragédia do Herói",
    "tfd2a1cb0acc13f38 Transformação física",
    "t3164cc553789c72a Treinamento Intensivo",
    "t9306d428a0eb890b Triângulo Amoroso",
    "t5bf803f418dcf43f Troca de Corpos",
    "tb03ccdcbd0ea36b5 Viagem de formação",
    "ta467a3f0e28a4271 Viagem no tempo",
    "t79f74b2bbf793fc2 Viagem pelo Corpo",
    "t8eac0441eca87bb4 Vida Dupla",
    "t53eaf543f2f31621 Vingança",
  ],
})){
  for(const entry of entries){
    const split=entry.indexOf(' '),id=entry.slice(0,split)
    if(id!=='-')tagAxesById941.set(id,axis)
    tagAxes940.set(normTag810(entry.slice(split+1)),axis)
  }
}
function tagAxis940(r,id){
  const canonical=tagAxesById941.get(id)
  if(canonical)return canonical
  for(const name of [r.name,...(r.aliases||[])]){
    const axis=tagAxes940.get(normTag810(name))
    if(axis)return axis
  }
  return 'Elementos'
}
function tagFacets940(host,all,onchange){
  const options=new Map(all.map(([id,r])=>[id,tagAxis940(r,id)]))
  const axes=[...new Set(options.values())].sort(collator214.compare)
  if(axes.length<2)return ()=>true
  const field=host.createEl('select',{cls:'axis940'})
  field.setAttribute('aria-label','Dimensão da Tag')
  for(const axis of ['',...axes]){
    const item=field.createEl('option',{text:axis||'Todas'})
    item.value=axis
  }
  field.onchange=onchange
  return id=>!field.value||options.get(id)===field.value
}
function tagLookup940(works,groups,reg){
  const map=semanticMap810(works,groups,reg),labels=new Map()
  for(const [id,t] of tagList810(reg))labels.set(id,[t.name,...(t.aliases||[])])
  const memo=new Map()
  return x=>{
    const path=x?.f?.path
    if(!memo.has(path))memo.set(path,(map.get(path)||[]).flatMap(id=>labels.get(id)||[]))
    return memo.get(path)
  }
}
function tagOnly940(terms,labels){
  const names=new Set(labels.map(normTag810))
  const required=terms.split(/[+,]/).map(normTag810).filter(Boolean)
  return required.length>0&&required.every(t=>names.has(t))
}
function tagList810(reg){
 return Object.entries(reg).filter(([,r])=>r&&typeof r.name==='string'&&!r.mergedInto).sort((a,b)=>collator214.compare(a[1].name,b[1].name))
}
function tagMatch810(q,[id,r]){return matchesText(q,r.name,...(Array.isArray(r.aliases)?r.aliases:[]),r.definition,id)}
function tagInput810(host,name,value='',choices=null,kind='text'){
 const el=formField(host,name,value,choices,kind)
 el.setAttribute('aria-label',name)
 if(kind!=='textarea')master(el,choices?'select':'input')
 if(choices)el.style.setProperty('appearance','auto','important')
 return el
}
function tagSearch810(host,name,value=''){
 const e=master(host.createEl('input'),'input')
 e.type='search';e.value=value;e.placeholder=name;e.setAttribute('aria-label',name)
 return e
}
function tagWord810(host,text,fn,detail){
 const b=host.createEl('button',{cls:'word810'});b.type='button';b.onclick=fn
 b.createEl('span',{text:titleCase252(text)})
 if(detail!=null)b.createEl('small',{text:String(detail)})
 return b
}
function tagDialog810(core,title){
 const dlg=new Modal(core.app);utility618(dlg);dlg.titleEl.setText(title)
 return {dlg,host:dlg.contentEl.createDiv({cls:'semanticUI810'})}
}
function tagCommit810(host,dlg,label,save){
 const b=button(host,label,async()=>{
  b.disabled=true
  try{if(await save()!==false)dlg.close()}catch(err){new Notice(err.message||'Revise os dados desta tag.')}
  finally{b.disabled=false}
 },true)
 return b
}
// Quick creation is a local draft. Only the work's Save publishes the new
// concept and its reference together, using the existing semantic transaction.
function exactConcept965(registry,label){
 const wanted=normTag810(label)
 if(!wanted)return null
 for(const [id,r] of Object.entries(registry))if([r.name,...(r.aliases||[])].some(term=>normTag810(term)===wanted))return canonical810(id,registry)
 return null
}
function themeConcept965(label){return themeNames30.some(t=>normTag810(t)===normTag810(label))}
function newConcept965(registry,name,definition){
 const label=String(name||'').trim(),existing=exactConcept965(registry,label)
 if(existing)return {id:existing,record:null}
 require800(!themeConcept965(label),'Este nome já é um tema.')
 const id=tagID810(),record={name:label,definition:String(definition||'').trim()}
 validateRegistry810({...registry,[id]:record})
 return {id,record}
}
function usedConcepts965(registry,pending,meta){
 const used=new Set([...(meta.semanticIds||[]),...Object.values(meta.semanticParts||{}).flat()])
 return {...registry,...Object.fromEntries(Object.entries(pending).filter(([id])=>used.has(id)))}
}
function quickConcept965(core,query,registry,created){
 const {dlg,host}=tagDialog810(core,'Nova Tag')
 dlg.modalEl.addClass('tagQuick965')
 const name=tagInput810(host,'Nome',titleCase252(query.trim())),definition=tagInput810(host,'Definição','',null,'textarea')
 name.maxLength=90;definition.maxLength=800;definition.rows=3
 const foot=host.createDiv({cls:'flow810 actions810'})
 button(foot,'Cancelar',()=>dlg.close())
 tagCommit810(foot,dlg,'Adicionar',()=>created(newConcept965(registry(),name.value,definition.value)))
 dlg.open()
 definition.focus()
}
function conceptForm810(core,id,saved){
 const reg=core.settings.semantic810||{},current=reg[id]||{},original=JSON.stringify(reg[id]),options=tagList810(reg).filter(([key])=>key!==id).map(([key,r])=>[key,titleCase252(r.name)])
 const {dlg,host}=tagDialog810(core,id?'Editar Tag':'Nova Tag')
 const name=tagInput810(host,'Nome',current.name),definition=tagInput810(host,'Definição',current.definition,null,'textarea')
 name.maxLength=90;definition.maxLength=800
 const aliases=tagInput810(host,'Sinônimos e Aliases',(Array.isArray(current.aliases)?current.aliases:[]).join('\n'),null,'textarea')
 aliases.placeholder='Uma Expressão por Linha'
 const links=host.createDiv(),rows=new Set()
 const add=(type='parents',target='',why='')=>{
  const box=links.createDiv({cls:'relation810'}),line=box.createDiv({cls:'flow810'})
  const kind=tagInput810(line,'Relação',type,[['parents','Mais Abrangente'],['related','Associada']])
  const to=tagInput810(line,'Tag de Destino',target,[['','Selecione'],...options])
  const reason=tagInput810(box,'Justificativa',why);reason.maxLength=400
  const row={kind,to,reason};rows.add(row)
  button(line,'Remover',()=>{box.remove();rows.delete(row)})
 }
 for(const k of ['parents','related'])for(const [to,reason] of Object.entries(current[k]||{}))add(k,to,reason)
 if(options.length)button(host.createDiv({cls:'flow810'}),'Adicionar Relação',()=>add())
 const foot=host.createDiv({cls:'flow810 actions810'})
 button(foot,'Voltar',()=>dlg.close())
 tagCommit810(foot,dlg,'Salvar',async()=>{
  if(id&&JSON.stringify(core.settings.semantic810?.[id])!==original)throw Error('Esta tag mudou. Reabra a edição para conferir.')
  const key=id||tagID810(),r={name:name.value.trim(),definition:definition.value.trim()}
  const terms=aliases.value.split('\n').map(a=>a.trim()).filter(Boolean)
  if(terms.length)r.aliases=terms
  for(const {kind,to,reason} of rows){
   const t=to.value,k=kind.value
   if(!t||!reason.value.trim())throw Error('Escolha uma tag de destino e justifique a relação.')
   if(Object.hasOwn(r[k]||{},t))throw Error('A relação já está na lista.')
   r[k]={...r[k],[t]:reason.value.trim()}
  }
  validateRegistry810({...core.settings.semantic810,[key]:r})
  await saveConcept810(core,key,r);saved(key)
 })
 dlg.open()
}
function conceptMerge810(core,id,saved){
 const reg=core.settings.semantic810,{dlg,host}=tagDialog810(core,'Fundir Tags')
 host.createEl('strong',{text:titleCase252(reg[id].name)})
 const to=tagInput810(host,'Incorporar em','',[['','Selecione'],...tagList810(reg).filter(([key])=>key!==id).map(([key,r])=>[key,titleCase252(r.name)])])
 const definition=host.createEl('small')
 to.onchange=()=>definition.setText(reg[to.value]?.definition||'')
 const foot=host.createDiv({cls:'flow810 actions810'})
 button(foot,'Voltar',()=>dlg.close())
 tagCommit810(foot,dlg,'Revisar Fusão',async()=>{
  if(!to.value)throw Error('Escolha a tag que vai receber os vínculos.')
  const result=await mergeConcept810(core,id,to.value)
  if(result===false)return false
  if(core.settings.semantic810?.[id]?.mergedInto)saved(to.value)
 })
 dlg.open()
}
function manageTags810(root,core,p,works,groups,open,redraw){
 const reg=core.settings.semantic810||{},all=tagList810(reg)
 const mapped=semanticMap810(works,groups,reg),linked=new Map()
 for(const x of works.filter(cultural570))for(const id of mapped.get(x.f.path)||[]){
  if(!linked.has(id))linked.set(id,[])
  linked.get(id).push(x)
 }
 const grouped=tagDrillIndex812(works,groups,reg,mapped)
 for(const [id,list] of linked)linked.set(id,grouped(list,[id]))
 const host=root.createDiv({cls:'semanticUI810 tagLibrary811'}),tools=host.createDiv({cls:'tagBar811'})
 const search=tagSearch810(tools,'Buscar Tag ou Sinônimo',p.tagQ810)
  const accepts=tagFacets940(tools,all,()=>draw())
 const saved=()=>redraw()
 const create=button(tools,'Nova Tag',()=>conceptForm810(core,'',saved))
 glyph520(create,'plus')
 const classify=button(tools,'Classificar',()=>preview810(core))
 glyph520(classify,'file-input')
 if(core.sync800?.state?.undo?.semantic810&&core.sync800.canUndo){
  const undo=button(tools,'',()=>undo810(core))
  quiet657(undo,'Desfazer');glyph520(undo,'undo-2')
 }
 const index=host.createDiv({cls:'ph-tiles tagGrid811'})
 function show(first,origin){
  const dlg=new Modal(core.app),trail=[]
  const c=dlg.contentEl
  styleDrill811(dlg)
  dlg.modalEl.addClass('tagDetail811')
  const panel=c.createDiv({cls:'semanticUI810'}),actions=panel.createDiv({cls:'flow810 tagActions811'})
  const about=actions.createDiv({cls:'tagAbout811'})
  const list=panel.createDiv({cls:'statDrillList31'})
  const finish=()=>{dlg.close();redraw()}
  let launched=false
  const restore=()=>{if(!launched&&origin?.isConnected)origin.focus({preventScroll:true})}
  dlg.onClose=restore
  const paint=id=>{
   const item=reg[id],matches=linked.get(id)||[]
   if(!item||item.mergedInto)return
   const title=titleCase252(item.name)
   dlg.titleEl.empty();dlg.titleEl.createSpan({text:title}).style.color='#b58af9'
   dlg.titleEl.createEl('small',{cls:'statDrillCount313',text:' · '+matches.length})
   actions.empty();list.empty()
   const terms=Array.isArray(item.aliases)?item.aliases.map(titleCase252):[]
   const aliases=terms.join(' · '),inline=aliases&&title.length+aliases.length<=52
   if(inline)dlg.titleEl.createEl('small',{cls:'tagAlias813',text:aliases})
   about.setText(item.definition)
   actions.appendChild(about)
   const buttons=actions.createDiv({cls:'flow810 tagButtons813'})
   if(trail.length)glyph520(button(buttons,'Voltar',()=>paint(trail.pop())),'chevron-left')
   const links=[]
   for(const [other,r] of all){
    const broader=item.parents?.[other],narrower=r.parents?.[id],related=item.related?.[other]||r.related?.[id]
    if(broader||narrower||related)links.push({other,name:titleCase252(r.name),
     label:broader?'Mais Abrangente':narrower?'Mais Específica':'Associada',
     icon:broader?'arrow-up':narrower?'arrow-down':'link-2',why:broader||narrower||related})
   }
   if(links.length||aliases&&!inline){
    const label=links.length?'Relações':'Sinônimos'
    const show=button(buttons,label+' · '+(links.length||terms.length),()=>{
     const {dlg:info,host}=tagDialog810(core,title)
     host.addClass('tagLinks813')
     if(aliases&&!inline){
      host.createEl('small',{text:'Sinônimos e Aliases'})
      host.createDiv({text:aliases})
     }
     for(const link of links){
      const row=host.createDiv({cls:'tagRelation813'})
      const b=button(row,link.name,()=>{info.close();trail.push(id);paint(link.other)})
      glyph520(b,link.icon)
      row.createEl('small',{text:link.label+' · '+link.why})
     }
     openWorkLayer812(info,dlg,show)
    })
    glyph520(show,links.length?'link-2':'tags')
    show.setAttribute('aria-haspopup','dialog')
   }
   glyph520(button(buttons,'Editar',()=>conceptForm810(core,id,finish)),'pencil')
   if(all.length>1)glyph520(button(buttons,'Fundir',()=>conceptMerge810(core,id,finish)),'merge')
   worksDrill811(list,matches,(b,name,color)=>{
    const mark=b.createSpan({cls:'ph-icon'});mark.style.color=color;setIcon(mark,name)
   },x=>{launched=true;dlg.close();open(x)})
   if(!matches.length)list.createEl('small',{text:'Nenhuma obra neste perfil.'})
   list.scrollTop=0;c.scrollTop=0
  }
  paint(first);dlg.open()
 }
 function draw(){
  const found=all.filter(entry=>accepts(entry[0])&&tagMatch810(search.value,entry))
  index.empty()
  if(!found.length){
   index.createEl('small',{text:all.length?'Nenhuma tag encontrada.':'Crie uma tag ou abra um pacote em Classificar.'})
   return
  }
  const items=index.ownerDocument.createDocumentFragment()
  for(const [id,r] of found){
   const b=index.ownerDocument.createElement('button')
   b.className='ph-tile tagCard811';b.type='button'
   b.createEl('strong',{text:titleCase252(r.name)})
   b.createEl('small',{text:String(linked.get(id)?.length||0)})
   b.setAttribute('aria-haspopup','dialog');b.onclick=()=>show(id,b)
   items.appendChild(b)
  }
  index.appendChild(items)
 }
 search.oninput=()=>{p.tagQ810=search.value;draw()}
 draw()
}
// A ficha de uma edição aponta para a obra principal. O seletor compartilha
// as mesmas regras de rascunho, herança e episódios do cadastro.
async function openTags814(core,file,origin){
 try{
  const vault=core.app.vault,rows=partnerScope240(core).rows
  const row=rows.find(x=>x.f.path===file.path)
  if(!row||product570(row.m.format))throw Error('Confira a ficha e o perfil ativo.')
  if(row.m.work700){
   const set=index700(rows).by.get(file.path)
   if(!set)throw Error('Confira o vínculo de edições no Diagnóstico.')
   file=set.root.f
  }
  const path=file.path,raw=await vault.read(file),m=splitDoc(raw).m
  const work=m.type==='work'||m.type==='obra'
  if(file.path!==path||!work&&m.type!=='collection'||product570(m.format)||m.work700&&!m.hub700)throw Error('A ficha mudou. Reabra as tags.')
  const registry=clone800(core.settings.semantic810||{}),ctx=themeContext330(rows)
  const parents=work?paths222(m).map(p=>ctx.get(p)).filter(Boolean):[]
  const revisions=await Promise.all(parents.map(async g=>{
   const source=await vault.read(g.x.f)
   g.x={...g.x,m:splitDoc(source).m}
   return {file:g.x.f,path:g.x.f.path,source}
  }))
  const {dlg,host}=tagDialog810(core,'Tags')
  dlg.modalEl.addClass('tagWindow814')
  dlg.titleEl.createEl('small',{text:titleCase252(m.title||file.basename)})
  const panel=host.createDiv({cls:'actions510'}).createDiv({cls:'tagPanel811'})
  const editor=tagEditor810({modal:dlg,m,work,core,ctx,file,registry965:registry,group:{value:m.collection||''},
   mode:{value:m.themeMode||''},compositionMode:{value:m.collectionMode||''}})
  editor.open(panel)
  const shared=editor.inherited()
  const canEdit=!shared||series(m.format)
  const foot=host.createDiv({cls:'flow810 actions810'})
  const jump=shared?button(foot,'Editar Coleção',()=>{
   if(editor.read()){new Notice('Salve ou descarte as alterações da série antes de editar a coleção.');return}
   dlg.close();openTags814(core,shared.x.f,origin)
  }):null
  const close=button(foot,'Fechar',()=>dlg.close())
  if(canEdit){
   const save=button(foot,'Salvar',async()=>{
    if(save.disabled||!editor.read())return
    save.disabled=close.disabled=true
    panel.inert=true
    if(jump)jump.disabled=true
    try{
     for(const r of revisions)if(r.file.path!==r.path||await vault.read(r.file)!==r.source)throw Error('A coleção mudou. Reabra as tags.')
     if(!eq800(registry,core.settings.semantic810||{}))throw Error('O vocabulário mudou. Reabra as tags.')
     const meta={...m}
     editor.save(meta)
     const nextRegistry=editor.registry965(meta)
     if(!eq800(registry,nextRegistry)){
      if(path!==file.path||await vault.read(file)!==raw)throw Error('A ficha mudou. Reabra as tags.')
      await commitSemantic810(core,nextRegistry,[{path,before:raw,after:updateText260(raw,meta),label:'Tags · '+titleCase252(m.title||file.basename)}],registry)
     }else await vault.process(file,current=>{
      if(current!==raw||path!==file.path)throw Error('A ficha mudou. Reabra as tags.')
      if(!eq800(registry,core.settings.semantic810||{}))throw Error('O vocabulário mudou. Reabra as tags.')
      return updateText260(current,meta)
     })
     if(dlg.modalEl.isConnected)dlg.close()
     core.refresh()
    }catch(err){
     panel.inert=false
     save.disabled=close.disabled=false
     if(jump)jump.disabled=false
     new Notice(err.message||'Não foi possível salvar as tags.')
    }
   },true)
   dlg.persist=()=>{save.disabled=!editor.read()}
   dlg.persist()
  }
  openWorkLayer812(dlg,null,origin)
  return dlg
 }catch(err){new Notice(err.message||'Não foi possível abrir as tags.')}
}
function tagEditor810({modal,m,work,group,format,core,ctx,file,compositionMode,mode,registry965,summary}){
 const pending965={},registryNow965=()=>registry965?{...registry965,...pending965}:core.settings.semantic810||{}
 const edition=!!(modal.addEdition700||m.work700&&!m.hub700)
 const isSeries=()=>work&&series(format?.value||m.format)
 const serial=()=>!work&&composition352({...m,format:format?.value||m.format,themeMode:mode.value,collectionMode:compositionMode.value},ctx.get(file?.path)?.members||[])==='serial'
 const parent=meta=>tagParent942(paths222(meta).map(path=>{
  const entry=ctx.get(path)
  return entry&&{g:entry.x,mode:composition352(entry.x.m,entry.members),entry}
 }))?.entry
 const inherited=()=>work&&parent({...m,collection:group?.value||'',additionalCollections22:group?.value===m.collection?m.additionalCollections22:[]})
 const canonical=(ids,reg)=>[...new Set((Array.isArray(ids)?ids:[]).map(id=>{try{return canonical810(id,reg)}catch{return id}}))]
 const original={semanticIds:m.semanticIds||[],semanticMode:m.semanticMode||'',semanticParts:m.semanticParts||{}}
 let draft=null,showTab,query='',seasonKey='',episodeKey=''
 function paint(){showTab?.(!product570(format?.value||m.format))}
 for(const el of [group,format?.element||format])el?.addEventListener?.('change',paint)
 function open(host){
  host.empty()
  const reg=registryNow965(),all=tagList810(reg)
  const root=edition?(modal.addEdition700?.m||core.rows().find(x=>x.m.work700===m.work700&&x.m.hub700)?.m):null
  const g=edition?(root&&parent(root)):inherited()
  const value=draft||original
  let base=canonical(g?g.x.m.semanticIds:edition?root?.semanticIds:value.semanticIds,reg)
  const parts=Object.fromEntries(Object.entries(value.semanticParts).map(([k,v])=>[k,canonical(v,reg)]))
  let how,season,episode,scope='',units
  const modeValue=()=>how?.value||''
  function stage(){
   const next={semanticIds:g?value.semanticIds:base,semanticMode:modeValue(),semanticParts:{...parts}}
   if(isSeries()&&!original.semanticMode&&next.semanticMode==='shared')next.semanticMode=''
   draft=eq800(next,original)?null:next
   modal.persist?.()
  }
  function field(row,name,initial,options){
   const input=formField(row,name,initial,options)
   input.setAttribute('aria-label',name)
   return input
  }
  if(!work){
   const fixed=serial()
   how=field(host,'Classificação',fixed?'shared':value.semanticMode,fixed?[['shared','Compartilhada']]:[['','Automática · Individual'],['shared','Compartilhada'],['individual','Individual']])
   how.disabled=fixed
   how.onchange=()=>{stage();render()}
  }else if(isSeries()&&!edition){
   const seasons=seasonStats174(m).rows
   const row=host.createDiv({cls:'tagScopes811'})
   how=field(row,'Classificação',value.semanticMode||'shared',[['shared','Compartilhada'],['individual','Por Temporada ou Episódio']])
   units=row.createDiv({cls:'tagUnits811'})
   season=field(units,'Temporada',seasonKey,[['','Série Inteira'],...seasons.map(({id})=>[id,'Temporada '+id])])
   episode=field(units,'Episódio','',[])
   const change=()=>{
    seasonKey=season.value;episodeKey=episode.value
    scope=how.value==='individual'&&seasonKey?'s'+seasonKey+(episodeKey?'e'+episodeKey:''):''
    units.hidden=how.value!=='individual'
    render()
   }
   season.onchange=()=>{
    const n=seasons.find(s=>String(s.id)===season.value)?.known||0
    episode.empty();episode.createEl('option',{value:'',text:'Temporada Inteira'})
    for(let i=1;i<=Math.min(n,10000);i++)episode.createEl('option',{value:String(i),text:'Episódio '+i})
    episode.disabled=!n;change()
   }
   how.onchange=()=>{stage();change()}
   episode.onchange=change
  }
  const bar=host.createDiv({cls:'tagFind811'})
  const find=tagSearch810(bar,'Buscar Tag ou Sinônimo',query)
  if(registry965)find.placeholder='Buscar ou Criar Tag'
    const accepts=tagFacets940(bar,all,()=>{list.scrollTop=0;render()})
  const reset=button(bar,'Voltar a Herdar',()=>{delete parts[scope];stage();render()})
  glyph520(reset,'rotate-ccw')
  const caption=host.createEl('small')
  const selected=host.createDiv({cls:'picked811'})
  const creation=registry965?host.createDiv({cls:'tagCreate965'}):null
  const clues=!edition&&!g&&!product570(format?.value||m.format)?tags9811(summary?.value??m.summary,reg):[]
  let choose9811
  const proof=clues.length?clues9811(host,clues,id=>choose9811?.(id)):null
  const list=host.createDiv({cls:'choices811'})
  const status=host.createEl('small')
  function render(){
   const previous=list.scrollTop
   selected.empty();list.empty()
   const parent=scope&&episodeKey?parts['s'+seasonKey]||base:base
   const active=scope?parts[scope]||parent:base
   const locked=!!(edition||g&&!scope)
   const removeOverride=!!(scope&&parts[scope])
   host.classList.toggle('many811',!locked&&all.length>20)
   bar.hidden=locked||(!all.length&&!removeOverride&&!registry965)
   reset.hidden=!removeOverride
   const label=locked?(g?'Herdadas de '+titleCase252(g.title):'Tags da Obra'+(root?.title?' · '+titleCase252(root.title):'')):
    scope&&!removeOverride?(episodeKey&&parts['s'+seasonKey]?'Herdadas da Temporada':'Herdadas da Série'):''
   caption.hidden=!label;caption.setText(label)
   const toggle=id=>{
    if(!active.includes(id)&&active.length>=64){new Notice('A seleção permite até 64 tags.');return}
    const next=active.includes(id)?active.filter(v=>v!==id):[...active,id]
    if(scope)parts[scope]=next
    else base=next
    stage();render()
   }
   if(proof){
    // Evidência da sinopse geral não define uma temporada ou um episódio.
    choose9811=locked||scope?null:toggle
    proof(choose9811?active:clues.map(x=>x.id))
   }
   for(const id of active){
    const name=titleCase252(reg[id]?.name||id)
    if(locked)selected.createEl('span',{text:name})
    else{
     const b=button(selected,name,()=>toggle(id))
     b.setAttribute('aria-label','Remover '+name)
     const x=b.createSpan({cls:'remove811'})
     x.setAttribute('aria-hidden','true');setIcon(x,'x')
    }
   }
   selected.hidden=!active.length
   const exact965=registry965&&exactConcept965(reg,query)
   const candidate965=!!(registry965&&!locked&&validTagText810(query.trim(),90)&&!exact965&&!themeConcept965(query))
   if(creation){
    creation.empty();creation.hidden=!candidate965
    if(candidate965){
     const add=button(creation,'',()=>{
      if(active.length>=64){new Notice('A seleção permite até 64 tags.');return}
      quickConcept965(core,query,registryNow965,({id,record})=>{
       if(!modal.modalEl.isConnected)throw Error('A ficha de tags foi fechada.')
       if(record)pending965[id]=record
       if(!active.includes(id)){const next=[...active,id];if(scope)parts[scope]=next;else base=next;stage()}
       query='';open(host);host.querySelector('.tagFind811 input')?.focus()
      })
     })
     setIcon(add.createSpan(),'plus');add.createSpan({text:'Criar '+titleCase252(query.trim())})
    }
   }
   let count=0
   if(!locked)for(const entry of all){
    const [id,r]=entry
    if(active.includes(id)||id!==exact965&&(!accepts(id)||!tagMatch810(query,entry)))continue
    const b=button(list,titleCase252(r.name),()=>toggle(id))
    b.setAttribute('aria-pressed','false')
    count++
   }
   list.hidden=!count
   const hint=locked&&!active.length?'Sem tags atribuídas.':candidate965||registry965&&!all.length&&!query.trim()?'':registry965&&query.trim()&&themeConcept965(query)&&!exact965?'Este nome já é um tema.':!locked&&!all.length&&!registry965?'Crie a primeira tag na aba Tags.':
    !locked&&!count&&!all.some(t=>active.includes(t[0])&&(t[0]===exact965||accepts(t[0])&&tagMatch810(query,t)))?'Nenhuma tag encontrada.':''
   status.hidden=!hint;status.setText(hint)
   list.scrollTop=previous
  }
  find.oninput=()=>{query=find.value;list.scrollTop=0;render()}
  find.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&creation&&!creation.hidden){e.preventDefault();creation.querySelector('button')?.click()}}
  if(season){
   const key=episodeKey
   season.onchange()
   if(key&&[...episode.options].some(o=>o.value===key)){episode.value=key;episode.onchange()}
  }else render()
 }
 return {open,inherited,registry965:meta=>usedConcepts965(registry965||core.settings.semantic810||{},pending965,meta),bind:fn=>{showTab=fn;paint()},paint,read:()=>draft,restore:t=>{
  draft=t&&Array.isArray(t.semanticIds)?t:null;paint()
 },save:meta=>{
  if(edition)return
  if(!draft){
   if(!work&&compositionMode.value!==(m.collectionMode||'')&&serial()&&meta.semanticMode==='individual')meta.semanticMode='shared'
   return
  }
  if(!inherited()){
   if(draft.semanticIds.length)meta.semanticIds=draft.semanticIds
   else delete meta.semanticIds
  }
  if(!work||series(meta.format)){
   if(!work&&serial())meta.semanticMode='shared'
   else if(draft.semanticMode)meta.semanticMode=draft.semanticMode
   else delete meta.semanticMode
  }
  if(work&&series(meta.format)){
   if(Object.keys(draft.semanticParts).length)meta.semanticParts=draft.semanticParts
   else delete meta.semanticParts
  }
  validateRefs810(meta,registryNow965())
 }}
}
// A leitura do calendário já seleciona as fichas e conhece o período.
// Guardar somente as partes consumidas, sem copiar registros ou comentários.
function tagScopesForWork812(m,listed,inRange){
 const scopes=new Set()
 const parts=series(m.format)&&m.semanticMode==='individual'&&m.semanticParts
 const entries=parts&&listed.length>1?[...listed].sort((a,b)=>order(b,a)):listed
 const progress=parts?new Map():null
 let finished=false
 for(const e of entries){
  const d=e.data||{}
  if(!e.status||e.status===states[2]||d.registration700||!isActivity(e,false))continue
  const active=e.date&&inRange(e),mark=autoEp530(d)
  if(!parts){
   if(active&&mark?.on!==false){scopes.add('');break}
   continue
  }
  const sn=+(d.season??e.season??1)
  if(!Number.isSafeInteger(sn)||sn<1||m.excludedSeasons344?.[sn])continue
  const key='s'+sn
  if(finished&&e.repeat){progress.clear();finished=false}
  if(e.status===states[1])finished=true
  // checked22 é cumulativo. Ler o histórico anterior ao recorte apenas para
  // saber quais episódios foram acrescentados agora. prior22 não tem datas.
  const previous=progress.get(sn)||0,checks=d.checked22??e.checked22?.[sn]
  const next=Array.isArray(checks)?new Set(checks.map(Number)):+(d.n??e.position??0)
  if(next instanceof Set||next>0)progress.set(sn,next)
  if(!active||mark?.on===false)continue
  const add=ep=>scopes.add(own800(parts,key+'e'+ep)?key+'e'+ep:key)
  if(mark?.ep){add(mark.ep);continue}
  const before=n=>previous instanceof Set?previous.has(n):previous>=n
  let added=false
  if(next instanceof Set){
   for(const n of next)if(!before(n)){add(n);added=true}
  }else if(Number.isSafeInteger(next)&&next>0&&next<=10000){
   for(let n=previous instanceof Set?1:previous+1;n<=next;n++)if(!before(n)){add(n);added=true}
  }
  if(!added)scopes.add(key)
 }
 // Algumas fichas importadas registram apenas as datas de início e conclusão.
 if(!listed.length&&m.status!==states[2]&&[m.started,m.finished].some(date=>date&&inRange({date}))){
  scopes.add(parts&&m.season?'s'+m.season:'')
 }
 return scopes
}
function tagFrequency812({data,works,groups,reg}){
 if(!reg||!data?.tagScopes812?.size)return []
 const index=compositionIndex352(works,groups),tags=new Map()
 const base=semanticMap810([...data.tagScopes812.keys()],groups,reg,{index,includeParts:false})
 for(const [x,scopes] of data.tagScopes812){
  const path=x.f.path,parts=x.m.semanticParts,ids=new Set(),unit=sample352(x,index)
  for(const key of scopes){
   const override=key?parts?.[key]??parts?.[key.split('e')[0]]:null
   const values=override??base.get(path)
   for(const id of Array.isArray(values)?values:[])try{ids.add(canonical810(id,reg))}catch{ /* Diagnosticado na ficha. */ }
  }
  for(const id of ids){
   const name=reg[id]?.name
   if(!name)continue
   if(!tags.has(id))tags.set(id,{id,name:titleCase252(name),value:0,list:[],units:new Set()})
   const r=tags.get(id)
   r.units.add(unit);r.value=r.units.size;r.list.push(x)
  }
 }
 return [...tags.values()].sort((a,b)=>b.value-a.value||collator214.compare(a.name,b.name)||a.id.localeCompare(b.id))
}
// Só uma serialização integralmente vinculada pode substituir os volumes.
// A elegibilidade olha todos os membros visíveis, antes do recorte temporal.
function tagDrillIndex812(works,groups,registry,mapped=semanticMap810(works,groups,registry)){
 const index=compositionIndex352(works,groups),common=new Map()
 for(const [path,entry] of index){
  if(entry.mode!=='serial'||!entry.members.length)continue
  const [first,...rest]=entry.members,ids=new Set(mapped.get(first.f.path)||[])
  for(const x of rest){
   if(!ids.size)break
   const tags=mapped.get(x.f.path)||[]
   for(const id of ids)if(!tags.includes(id))ids.delete(id)
  }
  if(ids.size)common.set(path,ids)
 }
 return (list,ids)=>{
  const result=new Map()
  for(const x of list){
   const path=paths222(x.m).find(k=>common.has(k)&&ids.every(id=>common.get(k).has(id)))
   const item=path?index.get(path).g:x
   result.set(item.f.path,item)
  }
  return [...result.values()]
 }
}

// Cada janela mantém a anterior no lugar. Só a abertura de uma ficha encerra a cadeia.
const workParents812=new WeakMap()
function openWorkLayer812(dlg,parent,origin){
 const layer={parent,leaving:false}
 workParents812.set(dlg,layer)
 const closed=dlg.onClose
 dlg.onClose=()=>{
  closed?.call(dlg)
  if(!layer.leaving&&origin?.isConnected)origin.focus?.({preventScroll:true})
 }
 dlg.open()
}
function leaveWorkLayers812(dlg){
 while(dlg){
  const layer=workParents812.get(dlg)
  if(layer)layer.leaving=true
  dlg.close()
  dlg=layer?.parent
 }
}

// Pontos de tangência de retângulos medidos com a própria fonte do painel.
// A distribuição é determinista. As áreas de toque também não se sobrepõem.
function cloudLayout812(items,width,height){
 const placed=[],gap=width<410?2:3
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
 for(const [i,item] of items.entries()){
  const {w,h}=item
  if(w>width||h>height)continue
  const angle=i*2.39996323-.48,rad=i?Math.min(.8,.12+.02*i):0
  const cx=width/2+Math.cos(angle)*rad*(width-w)/2
  const cy=height/2+Math.sin(angle)*rad*(height-h)/2
  const ys=[cy-h/2]
  for(const r of placed)ys.push(r.y-h-gap,r.y+r.h+gap)
  let best=null
  for(const y of ys){
   if(y<0||y+h>height)continue
   let start=0
   const fit=end=>{
    if(end-start<w)return
    const x=clamp(cx-w/2,start,end-w)
    const ix=Math.abs(x+w/2-width/2),iy=Math.abs(y+h/2-height/2)
    const edge=Math.hypot((ix+w/2)/width,(iy+h/2)/height)
    const score=((x+w/2-cx)/width)**2+((y+h/2-cy)/height)**2+4*Math.max(0,edge-.51)**2
    if(!best||score<best.score)best={...item,x,y,score}
   }
   for(const r of placed){
    if(r.y+r.h+gap<=y+.01||r.y>=y+h+gap-.01)continue
    fit(r.x-gap);start=Math.max(start,r.x+r.w+gap)
   }
   fit(width)
  }
  if(best){placed.push(best);placed.sort((a,b)=>a.x-b.x)}
 }
 return placed
}
function renderCloud812(host,data,detail){
 let previous=0,watch
 const palette=['#b58af9','#74bfae','#90afd8','#dc90b3','#c5acdF','#93bdad','#d8b77e','#97acd1','#bb99ea','#81c4bf']
 function paint(force=false){
  if(!host.isConnected){watch?.disconnect();return}
  const width=host.clientWidth
  if(width<80||previous===width&&!force)return
  previous=width
  const pad=4,W=width-2*pad,H=Math.round(Math.min(480,Math.max(320,210+width*.3)))
  const n=Math.min(data.length,Math.max(20,Math.min(64,Math.round(W/13))))
  const top=data[0].value,base=data[n-1].value,max=Math.min(52,Math.max(26,W*.078))
  const focused=host.ownerDocument.activeElement?.dataset?.tag812
  host.empty()
  const pool=[]
  for(const [i,r] of data.slice(0,n).entries()){
   const weight=top===base?(n<=3?.89:n<=8?.52:.2):((r.value-base)/(top-base))**1.35
   const px=+(13+(max-13)*weight).toFixed(1)
   const b=host.createEl('button',{cls:'cloudWord812',text:r.name})
   b.type='button';b.dataset.tag812=r.id
   b.setAttribute('aria-label',r.name+' · '+r.value+(r.value===1?' narrativa':' narrativas'))
   b.setAttribute('aria-haspopup','dialog')
   b.style.setProperty('--size812',px+'px')
   b.style.setProperty('--weight812',weight>.73?'600':weight>.28?'500':'400')
   b.style.setProperty('--ink812',palette[(i+Math.floor(i/10)*3)%palette.length])
   b.onclick=()=>detail(r,b)
   pool.push({b,i,px})
  }
  // Duas leituras em lote, inclusive para o ajuste de expressões extensas.
  const large=pool.map(o=>({...o,width:o.b.offsetWidth}))
  for(const {b,width:w,px} of large)if(w>W*.9)b.style.setProperty('--size812',Math.max(13,Math.floor(px*W*.9/w))+'px')
  const items=pool.map(({b,i})=>{
   const w=Math.min(W,b.offsetWidth+1),h=b.offsetHeight+1
   const vertical=n>=9&&i>2&&w<Math.min(H*.55,W*.45)&&w>h*1.7&&[3,6,11,17,22,26,33,39,47,55].includes(i)
   return {b,w:vertical?h:w,h:vertical?w:h,vertical}
  })
  const fit=cloudLayout812(items,W,H)
  const left=Math.min(...fit.map(t=>t.x)),right=Math.max(...fit.map(t=>t.x+t.w))
  const start=Math.min(...fit.map(t=>t.y)),end=Math.max(...fit.map(t=>t.y+t.h))
  if(!fit.length){host.style.height='0px';return}
  const used=new Set(fit.map(t=>t.b))
  for(const {b} of items)if(!used.has(b))b.remove()
  host.style.height=Math.ceil(end-start+2*pad)+'px'
  for(const {b,x,y,w,h,vertical} of fit){
   b.style.left=(x+w/2+(width-left-right)/2)+'px'
   b.style.top=(y+h/2-start+pad)+'px'
   if(vertical)b.style.setProperty('--rotation812','-90deg')
   b.style.visibility='visible'
   if(b.dataset.tag812===focused)b.focus({preventScroll:true})
  }
 }
 paint()
 const el=host.ownerDocument,Observer=el.defaultView?.ResizeObserver
 if(Observer){
  let frame
  watch=new Observer(()=>{
   if(!host.isConnected){watch.disconnect();return}
   if(host.clientWidth===previous||frame)return
   frame=el.defaultView.requestAnimationFrame(()=>{frame=0;paint()})
  })
  watch.observe(host)
 }
 if(el.fonts?.status==='loading')el.fonts.ready.then(()=>paint(true))
}
function tagCloud812(host,{core,data,works,groups,section,drill}){
 const reg=core.settings.semantic810
 if(!reg||!Object.keys(reg).length)return
 const tags=tagFrequency812({data,works,groups,reg})
 if(!tags.length)return
 const box=section(host,'Nuvem de Tags')
 box.addClass('tagCloud812')
 const heading=box.querySelector('h4')
 const all=heading.createEl('button',{cls:'cloudList812',attr:{type:'button','aria-label':'Frequência das Tags','aria-haspopup':'dialog'}})
 setIcon(all,'list-ordered')
 function detail(r,origin,parent){
  const {dlg,host:body}=tagDialog810(core,r.name)
  dlg.modalEl.addClass('cloudDetail811')
  dlg.titleEl.style.color='#b58af9'
  body.createDiv({text:reg[r.id].definition})
  const row=body.createDiv({cls:'flow810 cloudMeta811'})
  row.createEl('strong',{text:'Frequência · '+r.value+(r.value===1?' Narrativa':' Narrativas')})
  const show=(from,label,list,tagIds)=>drill(label,list,{parent:dlg,origin:from,tagIds})
  const view=button(row,'Ver Obras',ev=>show(ev.currentTarget,r.name,r.list,[r.id]))
  glyph520(view,'library')
  const match=new Set(r.list.map(x=>x.f.path)),index=compositionIndex352(works,groups),linked=[]
  for(const other of tags){
   if(other===r)continue
   const list=other.list.filter(x=>match.has(x.f.path))
   if(list.length)linked.push({other,list,n:new Set(list.map(x=>sample352(x,index))).size})
  }
  if(linked.length){
   body.createEl('small',{text:'Também Presentes nas Mesmas Obras'})
   const grid=body.createDiv({cls:'index810'})
   for(const {other,list,n} of linked.sort((a,b)=>b.n-a.n||collator214.compare(a.other.name,b.other.name)).slice(0,8))
    tagWord810(grid,other.name,ev=>show(ev.currentTarget,r.name+' + '+other.name,list,[r.id,other.id]),n)
  }
  openWorkLayer812(dlg,parent,origin)
 }
 all.onclick=()=>{
  const {dlg,host:body}=tagDialog810(core,'Frequência das Tags')
  dlg.modalEl.addClass('cloudRanking812')
  const search=tagSearch810(body,'Buscar Tag ou Sinônimo')
  const list=body.createDiv({cls:'index810 picker810'})
  const paint=()=>{
   list.empty()
   for(const r of tags)if(tagMatch810(search.value,[r.id,reg[r.id]])){
    const b=tagWord810(list,r.name,()=>detail(r,b,dlg),r.value)
    b.addClass('cloudRank812')
   }
   if(!list.childElementCount)list.createEl('small',{text:'Nenhuma tag encontrada.'})
   list.scrollTop=0
  }
  search.oninput=paint;paint()
  openWorkLayer812(dlg,null,all)
 }
 renderCloud812(box.createDiv({cls:'cloudCanvas812'}),tags,detail)
}
// Fim da interface semântica 8.1
function diagnoseTags810(core,rows,warn,refresh){
 const reg=core.settings.semantic810||{}
 try{validateRegistry810(reg)}catch(e){
  const message=String(e.message),first=message.split(' · ')[0]
  let id=Object.hasOwn(reg,first)?first:''
  if(!id)for(const [key,t] of tagList810(reg)){
   const targets=[...Object.keys(t.parents||{}),...Object.keys(t.related||{})]
   if(targets.some(ref=>{try{return canonical810(ref,reg)===key}catch{return true}})){id=key;break}
  }
  if(!id&&message.includes('hierarquia'))for(const [key,t] of tagList810(reg)){
   const pending=Object.keys(t.parents||{}),seen=new Set()
   while(pending.length){
    const next=pending.pop()
    if(next===key){id=key;break}
    if(seen.has(next))continue
    seen.add(next);pending.push(...Object.keys(reg[next]?.parents||{}))
   }
   if(id)break
  }
  const entry=reg[id]
  const editable=entry&&typeof entry.name==='string'&&!entry.mergedInto&&(!entry.aliases||Array.isArray(entry.aliases))
  warn(null,'Tags · '+(id===first?message.slice(first.length+3):message),null,null,null,{
   path:'@tags/'+(editable?id:'registro'),name:editable?titleCase252(entry.name):'Vocabulário de Tags',
   label:editable?'Editar Tag':'Revisar Classificação',
   action:editable?()=>conceptForm810(core,id,refresh):()=>preview810(core)
  })
 }
 for(const {f,m} of rows){
  if(!['semanticIds','semanticParts','semanticMode'].some(k=>Object.hasOwn(m,k)))continue
  try{
   validateRefs810(m,reg)
   const duplicate=[]
   for(const [scope,list] of [['',m.semanticIds||[]],...Object.entries(m.semanticParts||{})]){
    const seen=new Set()
    for(const key of list){
     const id=canonical810(key,reg)
     if(seen.has(id))duplicate.push([scope,titleCase252(reg[id].name)].filter(Boolean).join(' · '))
     seen.add(id)
    }
   }
   if(duplicate.length)throw Error('Vínculo repetido após fusão · '+[...new Set(duplicate)].join(', '))
  }catch(e){
   const editable=['collection','work'].includes(m.type)&&(!m.work700||m.hub700)&&!product570(m.format)&&(!m.semanticIds||Array.isArray(m.semanticIds))&&(!m.semanticParts||Object.values(m.semanticParts).every(Array.isArray))
   warn(f,'Tags · '+e.message,null,null,null,{label:'Editar Ficha',action:editable?()=>new Entry(core,m.type,f).open():null})
  }
 }
}

const syncCSS800=`
.ph-home .ph-nav>button.ph-cog{position:relative!important;overflow:visible!important}
.ph-home .ph-nav>button.ph-cog>.syncDot834{position:absolute!important;top:-3px;right:-3px;width:8px;height:8px;border-radius:50%;background:#e1b767;box-shadow:0 0 0 1.5px var(--background-primary,#111);pointer-events:none;z-index:2}
.ph-home .ph-nav>button.ph-cog>.syncDot834[data-level="error"]{background:#ed625d}
.sync800{font-size:12px;line-height:1.5;overflow-wrap:anywhere;min-width:0;--sync800:var(--mint,#71bba8)}
.sync800 button.pd-control[hidden],.sync800 [hidden],.sync800[hidden],.sync800 .message800:empty{display:none!important}
.sync800 small,.sync800 summary,.sync800 .muted800{font-size:12px;color:var(--text-muted)}
.sync800 summary{width:fit-content;cursor:pointer;line-height:2.4}
.ph-home .settings801 .info801,.settings801 .state801,.settings801 label{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.settings801 .state801{flex:1 1 160px;gap:2px 9px}
.settings801 .state801 small{color:var(--ink);font-variant-numeric:tabular-nums}
.settings801 label{color:var(--dim);padding:5px 0 5px 6px;cursor:pointer}
.ph-home .settings801 .ph-options{margin:6px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
.ph-home .settings801 .info801 button.pd-control{height:auto!important;min-height:28px!important}
.settings801 .setup801,.sync800.stack801{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-top:6px}
.sync800 .credential801{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center}
.sync800 .credential801 input{min-width:0;width:100%;cursor:text}
.sync800 .credential801 button.pd-control{height:30px!important;min-width:100px!important}
.modal.syncModal801{max-width:min(440px,94vw)}
.syncModal801 .ph-foot{margin-top:12px}
.syncModal801 .ph-foot button.disconnect801{margin-right:auto!important;--tone618:var(--text-error,#ea8985)}
@container(max-width:465px){
 .settings801 .info801:has(button:not([hidden])) .state801{flex-basis:100%}
 .settings801 label{margin-left:auto}
 .ph-home .settings801 .ph-options button.pd-control{min-height:36px!important}
}
@container(max-width:300px){
 .ph-home .settings801 .ph-options{grid-template-columns:minmax(0,1fr)}
}
.sync800 .stack800{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}
.sync800 .line800{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.sync800 .line800 button.pd-control{white-space:normal!important;min-height:30px!important;height:auto!important;max-height:none!important}
.sync800 .message800{padding:4px 0;color:var(--text-muted)}
.sync800 .warning800{color:var(--text-error,#ea8985)}
.sync800 .history800{overflow:auto;max-height:32vh}
.sync800 .history800 div{padding-block:3px}
.sync800.review800{margin-block:8px}
.sync800.review800>summary{font-weight:500;color:var(--text-normal)}
.sync800 .item800{padding-block:8px;border-top:1px solid var(--background-modifier-border);display:grid;grid-template-columns:minmax(0,1fr);gap:4px}
.sync800 .item800 .values800{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr))}
.sync800 .value800{white-space:pre-wrap;overflow-wrap:anywhere;max-height:18vh;overflow:auto}
.sync800 .values800 button.pd-control{display:grid!important;justify-content:stretch!important;text-align:start!important;gap:3px;grid-template-columns:minmax(0,1fr);font-weight:400!important}
.sync800 .values800 button.pd-control[aria-pressed=true]{border-color:var(--sync800)!important;background:color-mix(in srgb,var(--sync800) 8%,transparent)!important}
.sync800 .values800 button[aria-pressed=true] small{color:var(--sync800)}
@media(pointer:coarse){
 .sync800 summary,.sync800.sync800 .line800 button.pd-control{min-height:36px!important;line-height:1.4}
 .sync800 summary{line-height:3}
}
`
const syncViews800=new WeakMap()
function watchSync800(core,paint,signal){
 let views=syncViews800.get(core)
 if(!views)syncViews800.set(core,views=new Set())
 const stop=()=>views.delete(paint)
 signal?.addEventListener('abort',stop,{once:true})
 views.add(paint)
 paint(true)
 return stop
}
function refreshSync800(core){
 for(const paint of [...(syncViews800.get(core)||[])])paint(false)
}
function syncCount800(s){return s?(s.conflicts?.length||0)+Number(!!s.error)+Number(!!s.pending):0}
function syncAttention800(s){
 if(!syncCount800(s))return null
 const n=s.conflicts?.length||0,p=s.pending
 const title=[s.error&&'Falha na sincronização',n&&(n===1?'1 conflito':n+' conflitos'),p&&(p===1?'1 lote pendente':p+' lotes pendentes')].filter(Boolean).join(' · ')
 const [icon,color]=s.error?['cloud-off','#ea8985']:n?['git-merge','#b58af9']:['cloud-upload','#e1b767']
 return {icon,color,title}
}
function syncDot834(core,anchor,signal){
 if(!core.sync800)return
 let dot
 watchSync800(core,()=>{
  const s=core.sync800,alert=syncAttention800(s)
  if(!alert){
   dot?.remove();dot=null
   anchor.removeAttribute('aria-description')
   return
  }
  if(!dot)dot=anchor.createEl('span',{cls:'syncDot834',attr:{'aria-hidden':'true'}})
  dot.dataset.level=s.error||s.conflicts?.length?'error':'pending'
  anchor.setAttribute('aria-description','GitHub Sync · '+alert.title)
 },signal)
}
function confirmUndo801(core){return ask(core.app,'Desfazer sincronização?','O lote inteiro será revertido no vault para preservar os vínculos. A próxima sincronização poderá enviar as alterações ao GitHub.')}
function syncUndo800(core,host,attempt){
 const undo=host.createDiv({cls:'row833'}),info=undo.createDiv(),summary=info.createEl('small')
 const list=info.createDiv({cls:'history800'})
 let revision
 const apply=button(undo.createDiv({cls:'line800'}),'Desfazer lote',()=>attempt(async()=>{
  const before=revision
  if(!await confirmUndo801(core))return
  if(before!==revision||!core.sync800.canUndo)throw Error('O lote mudou. Confira a prévia novamente.')
  await core.sync800.undo()
 }))
 return (sync,busy)=>{
  undo.hidden=!sync.canUndo;apply.disabled=busy
  const key=JSON.stringify([sync.canUndo,sync.undoLabels,sync.last])
  if(key===revision)return
  revision=key;list.empty()
  if(!sync.canUndo)return
  const changes=sync.undoLabels||[]
  const links=changes.length>0&&changes.every(t=>typeof t==='string'&&t.startsWith('Vínculo · '))
  summary.setText('Último lote'+(changes.length?' · '+changes.length+(links?(changes.length===1?' vínculo':' vínculos'):''):''))
  for(const text of changes)list.createEl('span',{text:links?text.slice('Vínculo · '.length):text})
 }
}
function syncSettings800(core,root,open,signal){
 const sync=core.sync800
 if(!sync)return
 section3(root,'GitHub Sync')
 const host=root.createDiv({cls:'sync800 settings801'})
 const info=host.createDiv({cls:'info801'}),copy=info.createDiv({cls:'state801',attr:{role:'status'}})
 const status=copy.createEl('span'),stamp=copy.createEl('small')
 const review=button(info,'Diagnóstico',open),recover=button(info,'Recuperar',preview)
 const autoLabel=info.createEl('label'),auto=check343(autoLabel)
 autoLabel.createEl('span',{text:'Automática'})
 const actions=host.createDiv({cls:'ph-bar ph-options'})
 const run=button(actions,'Sincronizar Agora',()=>attempt(()=>sync.run({},links=>preview823(core.app,links))))
 const check=button(actions,'Verificar Conexão',()=>attempt(async()=>{
  await sync.check()
  if(signal?.aborted)return
  verified=true
  timer=setTimeout(()=>{verified=false;paint()},3500)
 }))
 const manage=button(actions,'Gerenciar Acesso',access)
 const setup=host.createDiv({cls:'setup801'})
 const repo='leonebeavi/phantasmagoria-updates'
 const store=core.app.secretStorage
 const sessionOnly=!(store?.getSecret&&store?.setSecret)
 const session=copy.createEl('small',{text:'Token só nesta sessão'})
 const connect=credential(setup,'Token do GitHub','Conectar')
 setup.createEl('small',{text:'A sincronização publica catálogo, perfis e afinidades.'})
 const message=host.createDiv({cls:'message800 warning800',attr:{role:'alert'}})
 let working=false,dialog,timer,verified=false
 auto.onchange=()=>attempt(()=>sync.setAuto(auto.checked))
 signal?.addEventListener('abort',()=>{connect.clear();dialog?.box.close();clearTimeout(timer)},{once:true})
 function credential(parent,placeholder,action,box){
  const row=parent.createDiv({cls:'credential801'})
  const token=master(row.createEl('input',{type:'password',placeholder}),'input')
  token.autocomplete='off';token.spellcheck=false
  token.setAttribute('aria-label',box?'Novo token':'Token do GitHub')
  token.setAttribute('autocapitalize','none');token.setAttribute('autocorrect','off')
  const clear=()=>{token.value='';save.disabled=true}
  const save=button(row,action,()=>attempt(async()=>{
   const value=token.value.trim()
   clear()
   if(!value)return
   await sync.setToken(value)
   await sync.check()
   box?.close()
  }))
  const update=()=>{token.disabled=working||sync.busy;save.disabled=token.disabled||!token.value.trim()}
  token.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}}
  token.oninput=update
  return {update,clear}
 }
 function modal(title){
  const box=new Modal(core.app)
  utility618(box);box.titleEl.setText(title)
  box.modalEl.addClass('syncModal801');skin831(box,'cloud')
  const body=box.contentEl.createDiv({cls:'sync800 stack801'})
  const warning=body.createDiv({cls:'message800 warning800',attr:{role:'alert'}})
  const foot=box.contentEl.createDiv({cls:'ph-foot'})
  button(foot,'Voltar',()=>box.close())
  const current=dialog={box,body,foot,warning}
  box.onClose=()=>{current.input?.clear();if(dialog===current)dialog=null}
  return current
 }
 function access(){
  const d=modal('Gerenciar Acesso')
  d.body.createDiv({text:repo+' · main'})
  d.input=credential(d.body,'Novo token','Trocar Token',d.box)
  d.body.createEl('small',{text:'Contents · Leitura e escrita · '+(sessionOnly?'Só nesta sessão':'Segredos do Obsidian')})
  d.action=button(d.foot,'Desconectar',()=>attempt(async()=>{
   if(!await ask(core.app,'Desconectar do GitHub?','O token será removido desta configuração. Os arquivos remotos permanecerão no repositório.'))return
   if(dialog!==d)return
   await sync.setToken('');d.box.close()
  }))
  d.action.addClass('disconnect801')
  d.foot.prepend(d.action)
  paint();d.box.open()
 }
 function preview(){
  const d=modal('Recuperar última alteração')
  const changes=sync.undoLabels||[],before=sync.state?.undo
  const list=d.body.createDiv({cls:'history800'})
  for(const text of changes)list.createDiv({text})
  d.action=button(d.foot,'Desfazer lote',()=>attempt(async()=>{
   if(!await confirmUndo801(core))return
   if(dialog!==d)return
   if(!sync.canUndo||sync.state?.undo!==before)throw Error('O lote mudou. Abra a prévia novamente.')
   await sync.undo();d.box.close()
  }))
  paint();d.box.open()
 }
 async function attempt(fn){
  if(working||sync.busy||sync.updatePaused)return
  working=true;clearTimeout(timer);verified=false
  message.setText('');dialog?.warning.setText('')
  try{const task=fn();paint();await task}
  catch(e){(dialog?.warning||message).setText(e.message||'Confira a conexão no Diagnóstico.')}
  finally{working=false;refreshSync800(core)}
 }
 function paint(){
  const busy=working||sync.busy||sync.updatePaused,alert=syncAttention800(sync)
  const connected=sync.configured
  if(sync.busy||sync.error)verified=false
  check.setText(verified?'Conexão verificada':'Verificar Conexão')
  const state=sync.updatePaused?'Sincronização pausada para atualização':sync.busy?'Sincronizando…':alert?.title||(sync.last?'Última sincronização':'Pronto para sincronizar')
  status.setText(connected||alert?state:repo)
  status.style.color=alert?.color||'var(--dim)'
  session.hidden=connected||!sessionOnly||!!alert
  stamp.hidden=!sync.last||!connected
  if(!stamp.hidden){
   const date=new Date(sync.last).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})
   stamp.setText(date.replace(', ',' às '));stamp.setAttribute('aria-label','Última sincronização em '+date)
  }
  review.hidden=!alert
  recover.hidden=!sync.canUndo
  actions.hidden=autoLabel.hidden=!connected
  auto.checked=sync.auto===true
  auto.disabled=run.disabled=check.disabled=manage.disabled=recover.disabled=!!busy
  if(connected){connect.clear();setup.remove()}
  else{
   if(!setup.parentElement)message.before(setup)
   connect.update()
  }
  if(dialog){dialog.input?.update();dialog.action.disabled=!!busy}
 }
 watchSync800(core,paint,signal)
}
function syncValue800(value,conflict){
 if(own800(grouped821,conflict?.path?.[3])&&obj800(value)){
  const studio=conflict.field?.endsWith('Encerramento')
  return grouped821[conflict.path[3]].filter(k=>own800(value,k)).map(k=>fieldLabel800(['','',k],studio)+' · '+syncValue800(value[k])).join('\n')||(conflict.path[3]==='inventory821'?'Sem Aquisição':'Sem Datas')
 }
 if(value===undefined)return 'Ausente'
 if(value===null)return 'Nulo'
 if(typeof value==='boolean')return value?'Sim':'Não'
 if(typeof value==='string')return value||'Vazio'
 return JSON.stringify(value,null,2)
}
// Cobertura publicada em cada documento íntegro, sem agregar passadas ou inferir estoque.
// Diagnóstico: o resumo local não altera os documentos de curadoria nem as decisões comerciais.
function validBreakdown9111(data,doc,kind){
 if(!data||!doc||data.kind!==kind||data.revision!==doc.sourceRevision||data.at!==doc.generatedAt||!/^[a-f0-9]{40}$/.test(data.blob))return false
 return curationProfiles900.every(p=>{
  const t=data[p],v=doc.profiles?.[p]
  return !!t&&!!v&&t.eligible===v.eligible&&t.checked===v.checked&&Number.isSafeInteger(t.closed)&&t.closed>=0&&t.closed<=v.checked&&(t.fresh===undefined||Number.isSafeInteger(t.fresh)&&t.fresh>=0&&t.fresh<=v.eligible-v.checked)
 })
}
// A publicação pode conter selos de ciclos anteriores, inclusive em itens pendentes.
// Cruzar com os vereditos da fila evita atribuir esses selos ao mês em análise.
function monthlyBreakdown936(queue,doc,data){
 const summary={}
 for(const p of curationProfiles900){
  const rows=doc.profiles[p].rows,kept=[],confirmed=new Set()
  for(const [key,e] of Object.entries(queue.entries)){
   if(!key.startsWith(p+'/')||e.status!=='verified')continue
   if(e.result==='rare')confirmed.add(key.slice(p.length+1))
   else if(e.result!=='common')return null
  }
  const rare=confirmed.size
  for(const row of rows){
   const entry=queue.entries[p+'/'+row.id]
   if(!entry)return null
   if(entry.status==='verified'){
    if(!confirmed.delete(row.id)||entry.at!==row.checkedAt)return null
   }else kept.push(row.checkedAt)
  }
  if(confirmed.size||rare>data[p].checked-data[p].closed)return null
  summary[p]={rare,kept}
 }
 return summary
}
function summarizeQueue9111(queue,doc,kind,blob){
 if(queue?.schema!=='phantasmagoria/queue/1'||queue?.kind!==kind||queue.sourceRevision!==doc.sourceRevision||!queue.entries||Array.isArray(queue.entries))return null
 const data={kind,revision:doc.sourceRevision,at:doc.generatedAt,blob}
 for(const p of curationProfiles900)data[p]={eligible:0,checked:0,closed:0}
 for(const [key,e] of Object.entries(queue.entries)){
  const p=key.split('/')[0]
  if(!curationProfiles900.includes(p)||!key.startsWith(p+'/')||!e)return null
  const t=data[p]
  t.eligible++
  if(e.status==='verified')t.checked++
  else if(e.status==='notFound'&&e.closed===true&&['noMatch','noReliableOffer','notReleased','insufficientEvidence','conflictingEvidence','unavailable'].includes(e.outcome)){
   t.closed++;t.checked++
  }else if(!['pending','inconclusive','blocked'].includes(e.status))return null
 }
 for(const p of curationProfiles900){
  const t=data[p],q=queue.profiles?.[p]
  if(!q||q.eligible!==t.eligible||q.checked!==t.checked||(q.closed??q.notFound??0)!==t.closed)return null
  if(kind==='daily'&&curationObject900(queue.adaptiveFresh)){
   const f=queue.adaptiveFresh[p]
   if(Number.isSafeInteger(f)&&f>=0&&f<=t.eligible-t.checked)t.fresh=f
  }
 }
 if(!validBreakdown9111(data,doc,kind))return null
 if(kind==='rarity')data.monthly936=monthlyBreakdown936(queue,doc,data)
 return data
}
async function rememberBreakdown9111(sync,kind,value){
 const key=kind+'Breakdown9111'
 if(!value||value===sync[key])return
 sync[key]=value
 try{await verified140(sync.ad,sync.path(key),JSON.stringify(value))}catch{}
}

function monthlyHint936(detail,doc,now,checked,eligible,closed,remaining){
 const summary=detail?.monthly936
 if(!summary)return null
 let rare=0,kept=0,live=0
 for(const p of curationProfiles900){
  const t=summary[p],rows=doc.profiles[p].rows
  if(!Number.isSafeInteger(t?.rare)||t.rare<0||t.rare>detail[p].checked-detail[p].closed||
     !Array.isArray(t.kept)||t.kept.length+t.rare!==rows.length)return null
  rare+=t.rare
  kept+=t.kept.filter(at=>now<curationTime900(at)+rarityTTL904).length
  live+=rows.filter(r=>now<curationTime900(r.checkedAt)+rarityTTL904).length
 }
 const common=checked-closed-rare
 const lines=['Fila · '+checked+' de '+eligible+' concluídos',
  rare+(rare===1?' raro':' raros')+' · '+common+(common===1?' comum':' comuns'),
  closed+' sem veredito · '+remaining+(remaining===1?' pendente':' pendentes')]
 if(kept||live!==rare)lines.push('Selos ativos · '+live+(kept?' ('+kept+(kept===1?' anterior':' anteriores')+')':''))
 return lines
}
function coverage910(core,now=Date.now()){
 const sync=core.sync800
 if(!sync)return []
 const active=curationMode900(core.settings)
 const day=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'})
 const today=day.format(now),result=[]
 for(const [name,doc,error,daily] of [['Curadoria',sync.curation900,sync.curationError900,true],['Raridade',sync.rarity904,sync.rarityError904,false]]){
  if(daily&&!active)continue
  if(!doc&&!error&&!sync.configured)continue
  const at=curationTime900(doc?.generatedAt),stamp=doc?day.format(at):''
  const expired=doc&&(daily?!curationFresh900(doc,now):now>=at+rarityTTL904)
  const previous=daily?stamp!==today:stamp.slice(3)!==today.slice(3)
  const status=!doc?(error?'Falha na leitura':'Sem dados'):expired?'Expirado':error?'Em cache':previous?(daily?'Data anterior':'Mês anterior'):''
  const profiles=curationProfiles900.map(key=>doc?.profiles[key])
  const valid=profiles.every(Boolean)
  const sum=field=>profiles.reduce((total,p)=>total+p[field],0)
  const checked=valid?sum('checked'):null,eligible=valid?sum('eligible'):null
  const kind=daily?'daily':'rarity'
  const detail=sync[kind+'Breakdown9111']
  const reliable=valid&&validBreakdown9111(detail,doc,kind)
  const closed=reliable?curationProfiles900.reduce((n,p)=>n+detail[p].closed,0):0
  const fresh=daily&&reliable?curationProfiles900.reduce((n,p)=>n+(detail[p].fresh||0),0):0
  const remaining=valid?Math.max(0,eligible-checked-fresh):null
  const note=!valid?'Sem dados':!eligible?'Sem itens elegíveis':!remaining?(fresh?'Cobertura em dia':'Cobertura completa'):remaining===1?'1 item pendente':remaining+' itens pendentes'
  // Uma base por perfil. A diária pode ser menor que a mensal por causa da sequência de volumes;
  // a mensal usa a própria base de itens lançados, sem somar pré-vendas futuras da diária.
  const total=valid?(daily?curationProfiles900.reduce((n,p)=>n+Math.max(doc.profiles[p].eligible,sync.rarity904?.profiles?.[p]?.eligible||0),0):eligible):null
  const skipped=total-eligible,verified=checked-closed
  // A regra de sequência resolve a elegibilidade diária sem consultar o preço do volume.
  const byRule=daily?skipped:0,covered=verified+fresh+byRule,off=closed+skipped-byRule
  const percent=total?Math.min(covered<total?99.9:100,Math.round(covered*1000/total)/10):null
  const segments=[]
  const monthly=!daily&&reliable?monthlyHint936(detail,doc,now,checked,eligible,closed,remaining):null
  if(total){
   const add=(key,count,label,extra='')=>{
    if(!count)return
    const title=label+' · '+count+' de '+total
    segments.push({key,count,title,extra,...(monthly?{lines:monthly}:{})})
   }
   const label=monthly?'Classificados':reliable?'Verificados':'Concluídos'
   const verifiedDetail=verified+' '+(reliable?(verified===1?'verificado':'verificados'):(verified===1?'concluído':'concluídos'))
   const adaptiveExtra=fresh?[verified?verified+(verified===1?' verificado hoje':' verificados hoje'):'',fresh+' em dia no ciclo',byRule?byRule+' fora da rodada':''].filter(Boolean).join(' · '):''
   add('ok',covered,fresh||byRule?'Cobertura':label,fresh?adaptiveExtra:byRule?verifiedDetail+' · '+byRule+' fora da rodada':'')
   add('pending',remaining,'Pendentes')
   if(daily)add('off',off,'Sem resultado seguro')
   else if(monthly)add('off',off,skipped?'Fora da análise':'Sem veredito',skipped?skipped+' fora da rodada':'')
   else add('off',off,'Fora da análise',[skipped?skipped+' fora da rodada':'',closed?closed+' sem resultado seguro':''].filter(Boolean).join(' · '))
  }
  result.push({name,stamp,status,checked,eligible,note,percent,total,remaining,skipped,closed,fresh,segments})
 }
 return result
}
function diagnoseCoverage910(core,root,box){
 if(!core.sync800)return
 const panel=root.createDiv({cls:'coverage910'})
 panel.setAttribute('role','group')
 root.createEl('style',{text:`
 .ph831 .coverage910:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:8px;margin-block:10px 6px;font-variant-numeric:tabular-nums;font-size:12px;line-height:1.35}
 .ph831 .coverage910 .check912{--tone912:#e1b767;display:flex;flex-direction:column;gap:7px;padding:10px 12px;min-width:0;border:1px solid var(--rule831);border-radius:8px;background:color-mix(in srgb,var(--tone912) 4%,transparent);border-color:color-mix(in srgb,var(--tone912) 20%,var(--rule831))}
 .ph831 .coverage910 .check912[data-kind=rare]{--tone912:#a98ae0}
 .ph831 .check912 .line912{display:flex;align-items:baseline;justify-content:space-between;gap:3px 8px;flex-wrap:wrap}
 .ph831 .check912 .line912:first-child{align-items:center}
 .ph831 .check912 .label912{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--tone912)}
 .ph831 .check912 .label912 svg{width:13px;height:13px;order:-1}
 .ph831 .check912 small{font-size:11px;color:var(--text-muted)}
 .ph831 .coverage910 .check912{position:relative;gap:3px}
 .ph831 .check912 .percent912{font-size:15px;font-weight:600;color:var(--tone912);white-space:nowrap}
 .ph831 .check912 .track912{display:flex;align-items:center;height:24px;margin:-1px 0 -7px;isolation:isolate;gap:0}
 .ph831 .check912 .part9111{position:relative;flex:0 0 auto;height:100%;cursor:help;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
 .ph831 .check912 .part9111:before{content:"";display:block;position:absolute;inset:9px 0;background:var(--tone912)}
 .ph831 .check912 .part9111:first-child:before{border-radius:4px 0 0 4px}
 .ph831 .check912 .part9111:last-child:before{border-top-right-radius:4px;border-bottom-right-radius:4px}
 .ph831 .check912 .part9111[data-key=off]:before{background:color-mix(in srgb,var(--text-muted) 64%,var(--background-primary))}
 .ph831 .check912 .part9111[data-key=pending]:before{background:repeating-linear-gradient(125deg,var(--rule831) 0 3px,color-mix(in srgb,var(--tone912) 45%,transparent) 3px 5px)}
 .ph831 .check912 .part9111:is(:focus-visible,[data-open=true]):before{inset-block:8px;filter:brightness(1.18)}
 .ph831 .check912 .part9111:focus-visible{outline:1px solid var(--tone912);outline-offset:1px;border-radius:4px}
 body>.ph-coverage-tip922:not([hidden]){position:fixed;z-index:10000;display:grid;gap:3px;box-sizing:border-box;color:var(--text-normal);background:var(--background-primary);border:1px solid var(--rule831,var(--background-modifier-border));border-radius:8px;padding:8px 10px;box-shadow:0 3px 14px #0003;pointer-events:none;text-align:center;font:12px/1.4 var(--font-interface,system-ui);font-variant-numeric:tabular-nums;white-space:normal;overflow-wrap:anywhere;text-wrap:balance}
 body>.ph-coverage-tip922 strong{font-weight:600;font-size:12px;color:var(--tone912)!important}
 body>.ph-coverage-tip922 small{font-size:11px;color:var(--text-muted)}
 `})
 let last='',opened=null
 const hide=()=>{
  if(!opened)return
  opened.tip.hidden=true
  opened.tip.remove()
  opened.part.dataset.open='false'
  opened=null
 }
 // O modal recorta o conteúdo que ultrapassa a última linha do Diagnóstico.
 const positionTip=()=>{
  if(!opened)return
  const {card,tip}=opened
  const rect=card.getBoundingClientRect()
  if(!card.isConnected||rect.bottom<=0||rect.top>=doc.defaultView.innerHeight){hide();return}
  tip.style.width=rect.width+'px'
  tip.style.left=rect.left+'px'
  tip.style.top=(rect.bottom+5)+'px'
 }
 const outside=e=>{if(opened&&!opened.part.contains(e.target))hide()}
 const escape=e=>{if(opened&&e.key==='Escape'){e.stopPropagation();hide()}}
 const doc=panel.ownerDocument
 doc?.defaultView?.addEventListener('resize',positionTip)
 doc?.addEventListener?.('scroll',positionTip,true)
 doc?.addEventListener?.('pointerdown',outside,true)
 doc?.addEventListener?.('keydown',escape,true)
 const stop=watchSync800(core,()=>{
  const state=coverage910(core),key=JSON.stringify(state)
  if(key===last)return
  hide()
  last=key;panel.empty();panel.hidden=!state.length
  // O Obsidian também usa aria-label como dica visual. Só a faixa deve abrir a caixa de detalhes.
  quiet657(panel,'Cobertura da wishlist')
  for(const {name,stamp,status,eligible,note,percent,total,remaining,segments} of state){
   const card=panel.createDiv({cls:'check912'})
   card.dataset.kind=name==='Raridade'?'rare':'daily'
   const head=card.createDiv({cls:'line912'})
   curationShine900(head.createEl('span',{cls:'label912',text:name}))
   const value=percent===null?'—':percent.toLocaleString('pt-BR')+'%'
   head.createEl('span',{cls:'percent912',text:value})
   const meta=card.createDiv({cls:'line912'})
   if(stamp)meta.createEl('small',{text:stamp})
   const info=[status,!eligible&&eligible!==null?note:remaining?'Em andamento':''].filter(Boolean).join(' · ')
   if(info||!stamp)meta.createEl('small',{text:info||note})
   card.setAttribute('role','group')
   quiet657(card,[name,stamp,value,note,status].filter(Boolean).join(' · '))
   if(!total)continue
   const track=card.createDiv({cls:'track912'})
   const tip=card.createDiv({cls:'tip9111 ph-coverage-tip922'})
   tip.hidden=true
   tip.setAttribute('aria-hidden','true')
   for(const seg of segments){
    const part=track.createDiv({cls:'part9111'})
    part.dataset.key=seg.key
    part.style.width=seg.count*100/total+'%'
    part.setAttribute('role','img')
    quiet657(part,[name,seg.title,seg.extra,...(seg.lines||[])].filter(Boolean).join(' · '))
    part.tabIndex=0
    const show=()=>{
     if(opened?.part===part)return
     hide();tip.empty()
     tip.createEl('strong',{text:seg.title})
     if(seg.extra)tip.createEl('small',{text:seg.extra})
     for(const text of seg.lines||[])tip.createEl('small',{text})
     const theme=doc.defaultView.getComputedStyle(card)
     for(const key of ['--tone912','--rule831'])tip.style.setProperty(key,theme.getPropertyValue(key))
     tip.style.fontFamily=theme.fontFamily
     doc.body.appendChild(tip)
     tip.hidden=false;part.dataset.open='true';opened={part,tip,card}
     positionTip()
    }
    const dismiss=()=>{if(opened?.part===part)hide()}
    part.onpointerenter=e=>{if(e.pointerType!=='touch')show()}
    part.onpointerleave=e=>{if(e.pointerType!=='touch')dismiss()}
    // Uma tela de toque pode redirecionar um toque na data para o elemento focável mais próximo.
    let outsideTouch=false
    part.onpointerdown=e=>{
     outsideTouch=false
     if(e.pointerType!=='touch')return
     const r=part.getBoundingClientRect()
     outsideTouch=e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
     if(outsideTouch){e.preventDefault();dismiss();return}
     show()
    }
    part.onclick=e=>{if(!outsideTouch||!e.detail)show();outsideTouch=false}
    part.onfocus=show
    part.onblur=dismiss
   }
  }
 })
 const close=box.onClose
 box.onClose=()=>{
  doc?.defaultView?.removeEventListener('resize',positionTip)
  doc?.removeEventListener?.('scroll',positionTip,true)
  doc?.removeEventListener?.('pointerdown',outside,true)
  doc?.removeEventListener?.('keydown',escape,true)
  hide();stop();close?.call(box)
 }
}

function diagnoseSync800(core,root,box,expand,update){
 if(!core.sync800)return
 const panel=root.createDiv({cls:'sync800 review800'})
 const top=panel.createDiv({cls:'row833'}),info=top.createDiv(),title=info.createEl('strong')
 const actions=top.createDiv({cls:'line800'}),body=panel.createDiv({cls:'stack800'})
 const error=body.createDiv({cls:'warning800'})
 const run=button(actions,'Sincronizar agora',()=>attempt(()=>core.sync800.run({},links=>preview823(core.app,links))))
 const hint=info.createEl('small')
 const bulk=body.createDiv({cls:'line800'}),rows=body.createDiv(),foot=body.createDiv({cls:'line800'})
 const message=body.createDiv({cls:'message800 warning800'})
 message.setAttribute('role','status')
 const undo=syncUndo800(core,body,attempt)
 let working=false,signature='',conflicts=[],limit=30,resolved=false
 const choices=new Map(),controls=[]
 const sides=[['local','Vault'],['remote','GitHub']]
 for(const [side,label] of sides)button(bulk,side==='local'?'Tudo do vault':'Tudo do GitHub',()=>{
  for(const c of conflicts)choices.set(c.key,side)
  select()
 })
 button(bulk,'Limpar',()=>{choices.clear();select()})
 const more=button(foot,'Ver mais',()=>{limit+=30;draw()})
 const apply=button(foot,'Aplicar seleção',()=>attempt(async()=>{
  const selection=Object.fromEntries(choices),before=signature,n=choices.size
  if(!n)return
  const local=Object.values(selection).filter(x=>x==='local').length
  if(!await ask(core.app,'Aplicar versões escolhidas?',local+' do vault · '+(n-local)+' do GitHub. Os campos sem seleção continuam em conflito.'))return
  if(before!==JSON.stringify(core.sync800.conflicts))throw Error('Os conflitos mudaram. Confira os valores atuais.')
  await core.sync800.resolve(selection)
  resolved=true;choices.clear()
 }))
 async function attempt(fn){
  if(working||core.sync800.busy||core.sync800.updatePaused)return
  working=true;message.setText('');paint(true)
  try{await fn()}catch(e){message.setText(e.message||'Tente novamente.')}
  finally{working=false;refreshSync800(core)}
 }
 function select(){
  const locked=working||!!core.sync800.busy||!!core.sync800.updatePaused
  for(const [button,key,side] of controls){
   button.setAttribute('aria-pressed',String(choices.get(key)===side))
   button.disabled=locked
  }
  for(const b of bulk.querySelectorAll('button'))b.disabled=locked
  apply.disabled=!choices.size||locked||!core.sync800.configured
  apply.setText('Aplicar seleção'+(choices.size?' · '+choices.size:''))
  more.hidden=limit>=conflicts.length
  more.disabled=locked
  bulk.hidden=conflicts.length<2
  foot.hidden=!conflicts.length
 }
 function draw(){
  rows.empty();controls.length=0
  for(const c of conflicts.slice(0,limit)){
   const item=rows.createDiv({cls:'item800'})
   item.createEl('strong',{text:[c.label,c.field].filter(Boolean).join(' · ')||c.key})
   item.createDiv({cls:'muted800 value800',text:'Base · '+syncValue800(c.base,c)})
   const values=item.createDiv({cls:'values800'})
   for(const [side,label] of sides){
    const b=button(values,'',()=>{
     if(choices.get(c.key)===side)choices.delete(c.key)
     else choices.set(c.key,side)
     select()
    })
    b.createEl('small',{text:label})
    b.createDiv({cls:'value800',text:syncValue800(c[side],c)})
    controls.push([b,c.key,side])
   }
  }
  select()
 }
 function paint(initial){
  const s=core.sync800,alert=syncAttention800(s),busy=working||s.busy
  if(!initial)update()
  if(s.busy)message.setText('')
  panel.hidden=!(alert||message.textContent||resolved&&s.canUndo)
  title.setText('GitHub Sync'+(alert?' · '+alert.title:''))
  error.setText(s.error||'');error.hidden=!s.error
  actions.hidden=!alert||!s.configured
  run.hidden=!s.configured
  run.disabled=!!busy
  run.setText(s.busy?'Sincronizando…':'Sincronizar agora')
  hint.setText(!s.configured?'Abra Sistema → GitHub Sync para conectar.':s.conflicts?.length?'Escolha a versão de cada campo.':'')
  const next=s.conflicts||[],key=JSON.stringify(next)
  if(key!==signature){
   signature=key;conflicts=next;choices.clear();limit=30;draw()
  }else select()
  undo(s,busy)
 }
 if(expand){
  panel.tabIndex=-1
  panel.focus?.({preventScroll:true})
  panel.scrollIntoView?.({block:'start'})
 }
 const stop=watchSync800(core,paint)
 const close=box.onClose
 box.onClose=()=>{stop();close?.call(box)}
}

// IDs imutáveis. A comparação de nomes não traduz nem infere relações entre conceitos.
function normTag810(s){
 return typeof s==='string'?s.toLowerCase().normalize('NFKD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim():''
}
let serialTag810=0
function tagID810(){
 const c=globalThis.crypto
 if(c?.randomUUID||c?.getRandomValues)return 't'+recordId121().replace(/-/g,'')
 return 't'+hash141([Date.now(),++serialTag810,Math.random(),Math.random()].join('|')).slice(0,32)
}
function canonical810(id,registry){
 const seen=new Set()
 for(;;){
  require800(id800(id)&&obj800(registry)&&own800(registry,id)&&obj800(registry[id]),'Referência a uma tag ausente. Confira o vocabulário.')
  require800(!seen.has(id),'Ciclo de fusões entre tags. Revise o destino.')
  const entry=registry[id]
  if(!own800(entry,'mergedInto'))return id
  seen.add(id);id=entry.mergedInto
 }
}
function validTagText810(x,max){
 return string800(x)&&!!normTag810(x)&&Array.from(x).length<=max&&!/(?:[a-z][a-z0-9+.-]*:\/\/|www\.|data:|<[^>]*>|!\[|(?:^|\s)(?:token|password|senha|api[_-]?key)\s*[:=])/i.test(x)
}
function validateRegistry810(registry){
 require800(obj800(registry),'Vocabulário de tags inválido.')
 const keys=['name','definition','aliases','parents','related','mergedInto']
 const labels=new Map(),parents=new Map(),incoming=new Map(),ids=Object.keys(registry)
 for(const id of ids){
  const t=registry[id]
  require800(id800(id)&&obj800(t)&&Object.keys(t).every(k=>keys.includes(k)),'Identidade ou campo de tag inválido.')
  require800(validTagText810(t.name,90)&&validTagText810(t.definition,800),id+' · Confira o nome e a definição da tag.')
  const canonical=canonical810(id,registry)
  if(!parents.has(canonical)){parents.set(canonical,new Set());incoming.set(canonical,0)}
  if(own800(t,'aliases'))require800(Array.isArray(t.aliases)&&t.aliases.every(a=>validTagText810(a,90)),id+' · Confira os sinônimos.')
  for(const label of [t.name,...(t.aliases||[])]){
   const normalized=normTag810(label)
   require800(!labels.has(normalized)||labels.get(normalized)===canonical,id+' · Nome ou sinônimo em uso por outra tag.')
   labels.set(normalized,canonical)
  }
 }
 for(const id of ids){
  const t=registry[id],from=canonical810(id,registry)
  for(const key of ['parents','related'])if(own800(t,key)){
   require800(obj800(t[key]),id+' · Relações de tags inválidas.')
   for(const [ref,reason] of Object.entries(t[key])){
    const dest=canonical810(ref,registry)
    require800(dest!==from,id+' · Uma tag não pode se relacionar consigo mesma.')
    require800(validTagText810(reason,400),id+' · Justifique a relação entre as tags.')
    if(key==='parents'&&!parents.get(from).has(dest)){
     parents.get(from).add(dest)
     incoming.set(dest,incoming.get(dest)+1)
    }
   }
  }
 }
 // Percurso iterativo para não estourar a pilha em hierarquias profundas.
 const queue=[...parents.keys()].filter(id=>!incoming.get(id))
 for(let i=0;i<queue.length;i++)for(const parent of parents.get(queue[i])){
  const n=incoming.get(parent)-1
  incoming.set(parent,n);if(!n)queue.push(parent)
 }
 require800(queue.length===parents.size,'A hierarquia de tags forma um ciclo. Confira os conceitos mais abrangentes.')
 return true
}
function validateRefs810(m,registry){
 require800(obj800(m),'Ficha inválida para classificação semântica.')
 const list=values=>{
  require800(Array.isArray(values)&&values.length<=64&&new Set(values).size===values.length,'Use até 64 IDs de tags sem repetição.')
  for(const id of values)canonical810(id,registry)
 }
 if(!['semanticIds','semanticMode','semanticParts'].some(k=>own800(m,k)))return true
 if(m.type)require800(['work','obra','collection'].includes(m.type),'Apenas obras e coleções podem receber tags.')
 if(own800(m,'semanticIds'))list(m.semanticIds)
 if(own800(m,'semanticMode'))require800(['shared','individual'].includes(m.semanticMode),'Modo de herança de tags inválido.')
 if(own800(m,'semanticParts')){
  require800(obj800(m.semanticParts)&&m.type!=='collection'&&(!m.format||series(m.format)),'Tags por parte exigem uma série.')
  for(const [key,values] of Object.entries(m.semanticParts)){
   const match=/^s([1-9]\d*)(?:e([1-9]\d*))?$/.exec(key)
   require800(match&&Number.isSafeInteger(+match[1])&&(!match[2]||Number.isSafeInteger(+match[2])),'Use s1 para temporada e s1e2 para episódio.')
   list(values)
  }
 }
 return true
}

// O conjunto efetivo não é gravado nas edições nem nas fichas de volumes.
function sharedGroup810(e){
 // A sequência compartilha as tags mesmo com temas individuais ou um modo legado.
 return e.mode==='serial'||e.g.m.semanticMode==='shared'
}
function tagParent942(entries){
 // Priorize a sequência sobre vínculos editoriais adicionais de cadastros antigos.
 return entries.find(e=>e?.mode==='serial')||entries.find(e=>e&&sharedGroup810(e))
}
function semanticMap810(works,groups,registry,{index=compositionIndex352(works,groups),includeParts=true}={}){
 const result=new Map(),hubs=new Map()
 const ids=a=>{
  const set=new Set()
  for(const id of Array.isArray(a)?a:[])try{set.add(canonical810(id,registry))}catch{} // O Diagnóstico aponta os vínculos inválidos.
  return [...set]
 }
 for(const g of groups)result.set(g.f.path,ids(g.m.semanticIds))
 for(const x of works){
  const {m,f}=x
  if(m.hub700&&m.work700)hubs.set(m.work700,f.path)
  const group=tagParent942(paths222(m).map(path=>index.get(path)))
  const tags=group?result.get(group.g.f.path):ids(m.semanticIds)
  // Partes continuam disponíveis na temporada e no episódio, sem alterar a ficha da sequência.
  const parts=includeParts&&group?.mode!=='serial'&&m.semanticMode==='individual'&&m.semanticParts?Object.values(m.semanticParts).flatMap(ids):[]
  result.set(f.path,[...new Set([...tags,...parts])])
 }
 for(const x of works)if(x.m.work700&&!x.m.hub700&&hubs.has(x.m.work700))result.set(x.f.path,result.get(hubs.get(x.m.work700)))
 return result
}
function cleanAliases810(target,values){
 const names=new Set([normTag810(target.name)])
 target.aliases=values.filter(v=>{
  const key=normTag810(v)
  if(names.has(key))return false
  names.add(key);return true
 })
 if(!target.aliases.length)delete target.aliases
}
async function saveConcept810(core,id,record){
 const old=core.settings.semantic810||{},value=clone800(record)
 require800(id800(id)&&!old[id]?.mergedInto&&!value.mergedInto,'Escolha uma tag ativa.')
 const previous=old[id]?.name
 const borrowed=previous&&Object.entries(old).some(([key,t])=>key!==id&&[t.name,...(t.aliases||[])].some(term=>normTag810(term)===normTag810(previous))&&canonical810(key,old)!==id)
 cleanAliases810(value,[...(value.aliases||[]),...(previous&&!borrowed?[previous]:[])])
 const registry={...old,[id]:value}
 validateRegistry810(registry)
 return commitSemantic810(core,registry,[],old)
}
function mergedRegistry810(old,source,target){
 validateRegistry810(old)
 const a=canonical810(source,old),b=canonical810(target,old)
 require800(a!==b,'Os dois nomes já indicam a mesma tag.')
 const reg=clone800(old),x=reg[a],y=reg[b]
 cleanAliases810(y,[...(y.aliases||[]),x.name,...(x.aliases||[])])
 x.mergedInto=b
 for(const kind of ['parents','related']){
  const groups=new Map()
  for(const [id,entry] of Object.entries(reg)){
   const from=canonical810(id,reg)
   for(const [ref,why] of Object.entries(entry[kind]||{})){
    const to=canonical810(ref,reg)
    if(from===to)continue
    if(!groups.has(from))groups.set(from,{})
    const notes=groups.get(from)
    if(notes[to]&&notes[to]!==why)notes[to]+=' '+why
    else notes[to]=why
   }
   delete entry[kind]
  }
  for(const [id,links] of groups)reg[id][kind]=links
 }
 validateRegistry810(reg)
 return reg
}
async function mergeConcept810(core,source,target){
 const old=clone800(core.settings.semantic810),registry=mergedRegistry810(old,source,target)
 const yes=await ask(core.app,'Fundir tags?',old[source].name+' passará a ser sinônimo de '+old[target].name+'. O nome e a definição de destino serão mantidos. Todos os vínculos passarão a apontar para essa identidade.')
 return yes&&commitSemantic810(core,registry,[],old)
}
function semanticExport810(list,settings){
 const concepts=publicRegistry810(settings.semantic810)
 if(!Object.keys(concepts).length)return {}
 const rows=[]
 for(const {m,f} of list){
  if(!syncFields810.some(k=>own800(m,k))||m.work700&&!m.hub700||product570(m.format))continue
  const ref=ref500(m,f,settings),id=settings.syncIds800?.[f.path]||ref
  validateRefs810(m,concepts)
  rows.push([ref,id,m.semanticIds||[],m.semanticMode||null,m.semanticParts||null])
 }
 return {semantic:{concepts,columns:['ref','id','semanticIds','semanticMode','semanticParts'],rows}}
}
function planSemantic810(raw,rows,settings){
 require800(typeof raw==='string'&&raw.length<=5242880&&new TextEncoder().encode(raw).length<=5242880,'Use um arquivo JSON de até 5 MB.')
 let p
 try{p=JSON.parse(raw)}catch{throw Error('Confira a sintaxe do JSON.')}
 const keys=(o,allow)=>obj800(o)&&Object.keys(o).every(k=>allow.includes(k))
 require800(keys(p,['schema','op','concepts','rows'])&&p.schema==='phantasmagoria/2'&&p.op==='semantic'&&Array.isArray(p.rows)&&p.rows.length<=5000,'Use um pacote de classificação phantasmagoria/2.')
 const expected=clone800(settings.semantic810||{}),registry={...expected},added=[]
 require800(!own800(p,'concepts')||obj800(p.concepts),'Confira o vocabulário do pacote.')
 for(const [id,r] of Object.entries(p.concepts||{})){
  require800(id800(id)&&obj800(r)&&!own800(r,'mergedInto'),'Crie as fusões na aba Tags.')
  if(own800(expected,id))require800(eq800(expected[id],r),'O conceito '+expected[id].name+' mudou. Consulte a versão atual antes de importar.')
  else {registry[id]=r;added.push(id)}
 }
 publicRegistry810(registry)
 require800(p.rows.length||Object.keys(p.concepts||{}).length,'O pacote está vazio.')
 const index=new Map(),seen=new Set(),items=[],hubs=new Map(),members=new Map()
 const composition=compositionIndex352(rows.filter(x=>x.table==='works'),rows.filter(x=>x.table==='collections'))
 for(const x of rows){
  const {m,f,id}=x
  if(x.table==='authors')continue
  for(const key of new Set([id,ref500(m,f,settings)])){
   require800(!index.has(key),'Identificador repetido. Consulte o Diagnóstico.')
   index.set(key,x)
  }
  const append=(map,key)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(x)}
  if(m.work700)append(hubs,m.work700)
  for(const path of paths222(m))append(members,path)
 }
 const describe=m=>[m.semanticMode==='individual'?'Individual':m.semanticMode==='shared'?'Compartilhada':'',
  ...(m.semanticIds||[]).map(id=>titleCase252(registry[canonical810(id,registry)].name)),
  ...Object.entries(m.semanticParts||{}).map(([k,ids])=>k+' · '+(ids.map(id=>titleCase252(registry[canonical810(id,registry)].name)).join(', ')||'Sem tags'))].filter(Boolean).join(' · ')||'Sem tags'
 for(const r of p.rows){
  require800(keys(r,['id','title','review','replace',...syncFields810])&&id800(r.id)&&(!own800(r,'title')||typeof r.title==='string')&&['replace','review'].every(k=>!own800(r,k)||typeof r[k]==='boolean')&&syncFields810.some(k=>own800(r,k)),'Linha de classificação inválida.')
  const x=index.get(r.id),key=x?.f.path||r.id
  require800(!seen.has(key),'A mesma ficha aparece duas vezes no pacote.')
  seen.add(key)
  const fields=Object.fromEntries(syncFields810.filter(k=>own800(r,k)).map(k=>[k,r[k]]))
  validateRefs810(fields,registry)
  for(const ids of [fields.semanticIds||[],...Object.values(fields.semanticParts||{})])require800(new Set(ids.map(id=>canonical810(id,registry))).size===ids.length,'Uma tag e seu sinônimo aparecem juntos. Use apenas o ID canônico.')
  const item={id:r.id,title:x?.m.title||r.title||r.id,review:!!r.review,next:describe(fields),fields,linked:[]}
  items.push(item)
  if(!x){item.locked='Ficha ausente';continue}
  const {m,f,raw:before}=x
  if(r.title!==undefined&&r.title!==m.title){item.locked='O título mudou';continue}
  if(!['works','collections'].includes(x.table)||product570(m.format)||m.work700&&!m.hub700){item.locked='Use a obra principal';continue}
  const meta={...m,...fields}
  validateRefs810(meta,registry)
  if(x.table==='collections')item.linked=(members.get(key)||[]).map(v=>v.m.title)
  else if(m.hub700)item.linked=(hubs.get(m.work700)||[]).map(v=>[v.m.title,v.m.publisher,v.m.language].filter(Boolean).join(' · '))
  item.group=x.table==='collections'
  if(item.group&&fields.semanticMode==='individual'&&composition.get(f.path)?.mode==='serial'){
   item.locked='Coleções serializadas compartilham as tags';continue
  }
  if(!item.group&&fields.semanticIds?.length&&serialPath352(m,composition)){
   item.locked='Classifique as tags na coleção serializada';continue
  }
  item.format=m.format
  item.next=describe(meta)
  if(!item.group&&own800(fields,'semanticMode')&&!series(m.format)){item.locked='Modo disponível em coleções e séries';continue}
  if(syncFields810.some(k=>own800(m,k)))item.prior=describe(m)
  const different=Object.keys(fields).filter(k=>!eq800(m[k],fields[k]))
  if(!different.length){item.locked='Sem alteração';continue}
  if((different.some(k=>own800(m,k))||r.review&&item.prior)&&!r.replace){item.locked='Classificação local preservada';continue}
  item.review||=!!item.prior
  item.edit={path:f.path,before,after:updateText260(before,meta),label:item.title}
 }
 return {expected,registry,added,items}
}
function preview810(core,raw){
 const {dlg,host}=tagDialog810(core,'Classificar Acervo')
 const body=host.createDiv({cls:'semanticUI810'}),status=host.createEl('small')
 let generation=0
 status.setAttribute('role','status')
 dlg.onClose=()=>{generation++}
 function entry(prior=''){
  body.empty();status.setText('')
  const input=body.createEl('textarea',{attr:{'aria-label':'Propostas de Classificação',placeholder:'Cole o JSON de classificação'}})
  input.spellcheck=false;input.value=prior
  const foot=body.createDiv({cls:'flow810 actions810'})
  const open=file260(body,review,t=>status.setText(t))
  button(foot,'Abrir JSON',open)
  button(foot,'Revisar',()=>review(input.value),true)
 }
 async function review(text){
  const ticket=++generation
  status.setText('Conferindo vínculos…')
  try{
   const {rows}=await core.sync800.scan()
   if(ticket!==generation)return
   const plan=planSemantic810(text,rows,core.settings)
   body.empty();status.setText('')
   render(plan)
  }catch(e){if(ticket===generation){entry(typeof text==='string'&&text.length<=5242880?text:'');status.setText(e.message||'Não foi possível conferir as fichas.')}}
 }
 function render(plan){
  dlg.titleEl.setText('Prévia da Classificação')
  const {items,registry,expected,added}=plan
  const names=tagList810(registry),proposed=new Set(added)
  const chosen=new Set(items.filter(x=>x.edit&&!x.review))
  const held=items.filter(x=>x.review&&x.edit).length
  const skipped=items.filter(x=>x.locked).length
  const tabs=body.createDiv({cls:'segments811'})
  let vocabulary=!items.length
  const changes=button(tabs,'Fichas · '+items.length,()=>toggle(false))
  const concepts=button(tabs,'Vocabulário · '+names.length,()=>toggle(true))
  const meta=body.createEl('small')
  meta.setText([added.length+' novos conceitos',held?held+' para conferir':'',skipped?skipped+' sem alteração':''].filter(Boolean).join(' · '))
  const search=tagSearch810(body,'Buscar Título ou Tag')
  const tools=body.createDiv({cls:'flow810'})
  let filter='all'
  const select=tools.createEl('select',{attr:{'aria-label':'Filtrar Propostas'}})
  select.style.cssText='width:auto;flex:1 1 130px'
  for(const [value,text] of [['all','Todas'],['review','Conferir'],['group','Coleções'],['selected','Selecionadas'],['locked','Preservadas']])select.createEl('option',{value,text})
  const displayed=()=>{
   const term=normTag810(search.value)
   return items.filter(x=>{
   if(filter==='review'&&(!x.review||!x.edit)||filter==='group'&&!x.group||filter==='selected'&&!chosen.has(x)||filter==='locked'&&!x.locked)return false
    return !term||x.search.includes(term)
   })
  }
  for(const x of items){
   const aliases=[...(x.fields.semanticIds||[]),...Object.values(x.fields.semanticParts||{}).flat()].flatMap(id=>registry[id].aliases||[])
   x.search=normTag810([x.title,x.next,x.format,x.prior,...aliases,...x.linked].join(' '))
  }
  const mark=on=>{
   for(const x of displayed())if(x.edit){if(on)chosen.add(x);else chosen.delete(x)}
   paint()
  }
  button(tools,'Marcar Filtro',()=>mark(true))
  button(tools,'Limpar Filtro',()=>mark(false))
  const list=body.createDiv({cls:'proposal811'})
  const foot=body.createDiv({cls:'flow810 actions810'})
  const tally=foot.createEl('strong')
  button(foot,'Cancelar',()=>dlg.close())
  let busy=false
  const apply=button(foot,'Aplicar',async()=>{
   if(busy)return
   const selected=[...chosen],edits=selected.map(x=>x.edit)
   if(!edits.length&&items.length)return
   const ticket=generation
   const text=edits.length+' fichas e '+added.length+' novos conceitos. O último lote poderá ser desfeito na aba Tags enquanto os dados não mudarem.'+(core.sync800.auto?' O GitHub Sync publicará as alterações.':'')
   if(!await ask(core.app,'Aplicar Classificação?',text)||generation!==ticket)return
   busy=true;apply.disabled=true;status.setText('Gravando o lote…')
   try{
    const changed=await commitSemantic810(core,registry,edits,expected)
    dlg.close()
    if(changed)new Notice('Classificação aplicada. Desfazer está disponível em Tags.')
   }catch(e){status.setText(e.message||'Confira as fichas e abra a prévia novamente.');busy=false;update()}
  },true)
  function update(){
   tally.setText(chosen.size+' de '+items.length)
   apply.disabled=busy||!(chosen.size||!items.length&&added.length)
  }
  function paint(){
   list.empty()
   const visible=vocabulary?names.filter(t=>tagMatch810(search.value,t)):displayed()
   for(const x of visible){
    const row=list.createEl(vocabulary||!x.edit?'div':'label')
    row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr);gap:4px 9px'
    if(vocabulary){
     const [id,t]=x
     row.createEl('strong',{text:titleCase252(t.name)+(proposed.has(id)?' · Nova':'')})
     row.createEl('small',{text:t.definition})
     if(t.aliases?.length)row.createEl('small',{text:t.aliases.map(titleCase252).join(' · ')})
     for(const k of ['parents','related'])for(const [to,why] of Object.entries(t[k]||{}))row.createEl('small',{text:(k==='parents'?'Mais Abrangente':'Associação')+' · '+titleCase252(registry[to].name)+' — '+why})
     continue
    }
    if(x.edit){
     row.style.gridTemplateColumns='auto minmax(0,1fr)'
     const check=check343(row)
     check.checked=chosen.has(x)
     check.onchange=()=>{
      if(check.checked)chosen.add(x);else chosen.delete(x)
      if(filter==='selected')paint();else update()
     }
    }
    const detail=row.createDiv()
    detail.style.cssText='display:grid;gap:2px'
    detail.createEl('strong',{text:titleCase252(x.title)}).style.fontWeight='500'
    if(x.locked||x.review||x.group||x.format)detail.createEl('small',{text:[titleCase252(x.locked)||x.review&&'Conferir',x.group&&'Coleção',titleCase252(x.format)].filter(Boolean).join(' · ')})
    if(x.prior&&x.prior!==x.next)detail.createEl('small',{text:'Atual · '+x.prior})
    detail.createEl('small',{text:x.next}).style.color=x.locked?'var(--text-muted)':'var(--mint810)'
    if(x.linked.length)detail.createEl('small',{text:x.linked.map(titleCase252).join(' · ')})
   }
   if(!visible.length)list.createEl('small',{text:'Nenhum resultado.'})
   update()
  }
  const reset=()=>{list.scrollTop=0;paint()}
  function toggle(to){
   vocabulary=to;search.value=''
   changes.setAttribute('aria-pressed',String(!to));concepts.setAttribute('aria-pressed',String(to))
   changes.classList.toggle('ph-selected',!to);concepts.classList.toggle('ph-selected',to)
   tools.style.display=to?'none':'flex'
   reset()
  }
  select.onchange=()=>{filter=select.value;reset()}
  search.oninput=reset;toggle(vocabulary)
 }
 dlg.open()
 if(raw)review(raw);else entry()
 return dlg
}
async function undo810(core){
 const sync=core.sync800,tx=sync.state.undo
 if(!tx?.semantic810)return
 const {dlg,host}=tagDialog810(core,'Desfazer Tags')
 const delta=tx.settings.find(s=>s.key==='semantic810')
 const labels=tx.changes.map(c=>c.label)
 if(delta)for(const id of new Set([...Object.keys(delta.before||{}),...Object.keys(delta.after||{})])){
  if(!eq800(delta.before?.[id],delta.after?.[id]))labels.push(titleCase252((delta.after?.[id]||delta.before[id]).name))
 }
 host.createEl('small',{text:'O último lote será revertido em conjunto. Alterações posteriores ficam protegidas.'})
 const list=host.createDiv({cls:'picker810 undoList811'})
 for(const name of labels)list.createDiv({text:titleCase252(name)})
 const foot=host.createDiv({cls:'flow810 actions810'})
 button(foot,'Voltar',()=>dlg.close())
 tagCommit810(foot,dlg,'Desfazer Lote',async()=>{
  if(tx!==sync.state.undo)throw Error('O lote mudou. Reabra a prévia.')
  await sync.undo()
 })
 dlg.open()
}

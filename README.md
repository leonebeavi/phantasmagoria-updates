# Phantasmagoria · Diário

O Phantasmagoria organiza um diário cultural no Obsidian. A versão **10.4.3** mantém o código atual do painel em [core/](core/). O atualizador continua entregando pacotes incrementais.

| O que você precisa fazer? | Onde começar |
| --- | --- |
| Resolver um erro de sincronização | [Diagnóstico e recuperação](GITHUB-SYNC.md#diagnóstico-e-recuperação) |
| Consultar o acervo | [Consulta remota](GITHUB-SYNC.md#consulta-remota) |
| Cadastrar ou corrigir fichas | [Primeiro, GitHub Sync](IMPORTAR.md#primeiro-github-sync) |
| Completar capas, retratos e logotipos | [Imagens locais](IMPORTAR.md#imagens-locais) |
| Configurar Google Books, AniList, TMDB e IGDB | [Passo a passo](docs/fontes/CONFIGURAR.md) |
| Conhecer as fontes de pesquisa e comparar custos | [Guia de fontes](docs/fontes/README.md) |
| Ver o andamento da Curadoria e da Raridade | [Consulta de situação](CURADORIA.md#consulta-de-situação) |
| Instalar uma atualização ou recuperar o painel | [Atualizar](#atualizar) · [Recuperar](#recuperar) |
| Testar a atualização e os botões do cadastro | [Conferência no Obsidian](docs/VALIDACAO-9812.md) |
| Entender sugestões e automação | [Onda 4](docs/ROADMAP.md#onda-4--atualização-autônoma) · [Fontes e limites](docs/fontes/limites-consultas.md) |
| Acompanhar entregas e retomar o desenvolvimento | [Roadmap](docs/ROADMAP.md) |
| Investigar um defeito do plugin | [Manutenção](#manutenção) · [Testes](tools/README.md) |
| Identificar uma alteração antiga | [Histórico por série](docs/historico/) |

O ajuste de capas, retratos e logotipos permite rotacionar a imagem livremente de −180° a +180° pela barra Rotação, junto de Zoom, Horizontal e Vertical, com prévia ao vivo. A rotação só é aplicada à imagem salva ao confirmar o ajuste.

## Botões das fichas · 10.4.3

Os atalhos de Edições, Resenha, Histórico e Anotações medem 26 × 26 px, como os de Curadoria e Lançamentos no Início. O ícone fica centralizado e a borda acompanha a cor dele. Em telas sensíveis ao toque, a área de acionamento continua com 34 × 34 px.

## Escrita e resenhas · 10.4.2

Resenha, Registro, Citação e Anotação seguem o visual de Ideia e Pensamento no Diário. Título opcional, texto e contador de palavras ficam no mesmo painel. Os botões ao lado dos títulos das subseções da ficha são quadrados.

Para excluir uma resenha, abra o editor pela ficha ou pelo Diário, toque na lixeira e confirme. A exclusão remove o título, o texto, as datas, o rascunho e o favorito da resenha. A nota, o histórico, as anotações e o favorito da obra permanecem. Edições vinculadas compartilham a resenha.

## Totais por mídia · 10.4.1

Em **Visão Geral** e **Atividade**, o total de **Mídias · Atividade** conta as obras distintas do filtro atual. Os totais de atividade, conclusões e abandonos ficam à direita dos títulos, em branco no tema escuro, inclusive quando o valor é zero. O detalhamento dos abandonos continua exclusivo de **Atividade**.

## Estatísticas e Diário · 10.4.0

Em **Atividade**, as barras de **Concluídas por Mídia** e **Abandonadas por Mídia** mostram os totais e permitem abrir as fichas pela cor ou pela legenda. **Visão Geral** mostra apenas as conclusões nesse detalhamento. Cada obra conta uma vez por resultado no período selecionado, mesmo com revisitas. Se houve abandono e conclusão no período, a obra aparece nos dois grupos. Um abandono sem data conhecida só entra no total de todo o histórico.

O **Acervo** mantém a classificação pelo estado atual. “Concluídas” exclui abandonos e “Não Concluídas” inclui obras próprias abandonadas. Os idiomas das edições aparecem por extenso. Em **Atividade Mensal**, o ano fica no cabeçalho e cada linha traz apenas o mês.

No **Diário**, o conteúdo e os controles “Ler mais” e “Ler menos” respeitam as mesmas margens à direita e embaixo nos cards com e sem capa. O lápis reserva espaço só no cabeçalho.

## Cabeçalhos sem avisos técnicos · 10.3.17

A ausência confirmada de ISBN não é exibida nas páginas das obras nem reserva uma linha vazia. Um ISSN válido continua visível. O campo Sem ISBN permanece disponível no editor, no Diagnóstico e nos dados; nenhuma ficha é modificada.

## Baralho de coleções filtradas · 10.3.16

A geometria do baralho considera a lista efetiva após incluir a capa representativa da coleção. Quando uma busca encontra apenas outro volume, as capas são sobrepostas e preenchidas corretamente, sem miniatura espremida nem camada vazia. A frente inteligente, as proporções, o shuffle e a apresentação dos produtos permanecem preservados.

## Detalhamento de afinidade · 10.3.15

As contribuições usam a mesma precisão para exibir o número e determinar sua cor: zero visual fica neutro, inclusive resíduos arredondados. As referências de Obras Semelhantes e Histórico da Coleção ficam imediatamente abaixo dos respectivos indicadores, dentro da mesma linha. Nota Prevista, Prioridade Final e o motor de afinidades permanecem inalterados.

## Selos de afinidade · 10.3.14

O hover dos lacres usa um brilho suave na cor de cada faixa, acompanhando o contorno orgânico sem fundo quadrado. A tremidinha, as dimensões, a interação por toque, o foco por teclado e os demais hovers permanecem. Teste: `node tools/testar-10314-selos.cjs core/main.js core/phantasmagoria.css`.

## Cabeçalhos das fichas · 10.3.13

A margem entre autoria e metadados foi compactada para equilibrar visualmente o intervalo com a linha de idiomas. Obras e coleções mantêm as suas tipografias e áreas clicáveis, e o ajuste considera as diferentes entrelinhas. Nenhuma dimensão, cor ou posição dos ícones de idiomas é alterada.

## Idiomas nas fichas · 10.3.12

O ícone de idiomas recebe lilás e a seta verde-água, com tons equivalentes de maior contraste no tema claro. Os nomes, dimensões, traços e espaçamentos continuam inalterados.

## Idiomas nas fichas · 10.3.11

Os cabeçalhos de obras e coleções usam a apresentação centralizada com ícone de idiomas, original, seta e edição. Os ícones têm 12 × 12 px e todos os intervalos horizontais têm 5 px. Os metadados, a linha de idiomas e os temas usam espaçamento óptico compacto e equilibrado, sem badges. Idiomas iguais aparecem uma só vez; um idioma isolado dispensa a seta e campos ausentes não reservam espaço. Nas coleções, informações explícitas ou concordantes dos volumes são exibidas sem alterar os dados. Indicadores compactos em cards e campos de edição mantêm sua finalidade. Teste: `node tools/testar-993-idiomas.cjs core/main.js core/phantasmagoria.css`.


## Cronologia · 10.3.7

Prévias em linha própria não recebem separador inicial. Os separadores entre informações na mesma linha são preservados.

## Cronologia · 10.3.6

A Cronologia apresenta uma prévia de até duas linhas nos eventos com texto. Tabelas, blocos de código e anexos são resumidos por contagem; trechos de prosa Markdown são formatados sem reproduzir o documento inteiro. O ícone e o horário permanecem alinhados ao topo. Clicar no evento continua abrindo a entrada completa, com as tabelas originais intactas no Diário.

## Diário · 10.3.5

A estrela do Diário usa as mesmas dimensões e deslocamentos das estrelas sobrepostas às capas no painel, ficando sobre a borda do canto inferior direito. O corpo dos cards sem capa continua com margens simétricas e não reserva uma faixa extra para o favorito.

## Diário · 10.3.4

Cards sem capa usam margens horizontais iguais em todo o corpo Markdown, sem reservar a largura dos ícones na área de texto. Os controles do cabeçalho e rodapé reservam seu próprio espaço. Na edição de Pensamentos e Ideias, o título tem 16 px e o texto 14 px, com entrelinha mais compacta; a criação mantém as medidas anteriores.

## Diário · 10.3.3

A estrela dos cards do Diário fica no canto inferior direito, com a mesma ação de favorito. As tabelas Markdown nos textos do painel ocupam toda a largura útil, com células centralizadas por padrão, alinhamentos explícitos preservados, cabeçalho destacado e divisórias discretas na cor de cada entrada. Editar Pensamentos ou Ideias usa o mesmo espaço de escrita e contador de palavras de Nova Entrada, mantendo o tipo original, a data e os controles de edição. Os controles Ler mais e Ler menos ficam alinhados à direita dos textos do Diário.

## Baralhos de Eventos · correção 10.3.10

A camada frontal opaca tem empilhamento explícito acima das cartas traseiras, com o mesmo contorno do botão normal. No hover ou foco, apenas a face frontal muda de cor; as cartas traseiras não giram, não se deslocam e não atravessam a frente. A dica padrão de temas permanece no card.

## Baralhos de Eventos · correção 10.3.9

A face frontal dos baralhos permanece opaca durante hover, foco e toque, sem expor as cartas traseiras pelo conteúdo. A única dica visual é a de temas, no card inteiro, com o mesmo mecanismo dos eventos avulsos. Não há seta, dica redundante ou alteração das dimensões.

## Baralhos de Eventos · 10.3.2

Em **Atualizações Recentes** e **Cronologia**, registros consecutivos relacionados podem aparecer em um baralho. Clique na frente para expandir os cards originais; clique novamente para recolher. As cartas têm a mesma geometria dos cards comuns, sem seta, e as camadas recuadas extrapolam apenas visualmente. A abertura não altera dados.

O agrupamento considera o mesmo perfil, dia, vínculo real de coleção/edição ou obra serializada e tipo de registro. Agrupa lotes identificados com dois ou mais registros; sem identificador, exige três registros distintos e horários válidos em até 30 minutos. Conclusão e nota compatíveis da mesma obra podem formar um par. Comentários, resenhas, revisitas e alterações de nota não são ocultados. Os filtros antecedem a composição do baralho; o limite de cartões é aplicado depois. A seleção de Atualizações Recentes preserva a preferência pelo evento mais recente de cada ficha.

A composição é exclusivamente uma projeção do histórico existente. Posse, Wishlist, edições ou temporadas que não geraram eventos no histórico não são apresentados como novos eventos fictícios. Nenhum registro é acrescentado, removido ou reclassificado. Teste sintético: `node tools/testar-1032-eventos.cjs core/main.js`.

## Dicas e barras de navegação · 10.3.1

Nos cards, a autoria e a produtora só mostram a dica com o texto completo quando a largura corta o crédito ou oculta nomes em `+N`. O toque no crédito abreviado revela os nomes. Os temas continuam disponíveis no restante do card. As dicas de botões e campos preservam ações, informações adicionais e legendas ocultas em telas estreitas.

As abas reservam 12 px até a primeira linha e 5 px entre as linhas de mídia, pesquisa, filtros e ordenação. No painel largo de desktop, os controles têm 26 px de altura e os ícones das barras ocupam botões quadrados. A barra de Autores mantém a busca e a ordenação na mesma linha quando há espaço. Painéis estreitos e telas de toque usam as dimensões responsivas.

Os testes de créditos e de navegação verificam a troca de capa, a abertura de uma única dica e as medidas das barras em nove abas. Para executá-los com os demais testes de interface, use `node tools/testar-grupo.cjs interface`.

## Desempenho · 10.3.0

Os blocos de estilo estáticos do painel passam a ser montados uma única vez por documento, evitando reinjeção de CSS a cada troca de aba. O `VaultIndex` mantém cache derivado somente leitura por geração (catálogo, edições, coleções e autoria), sem clonar o vault inteiro na navegação, e alternar para `Phantasmagoria.md` sem alterações não descarta o índice. Os filtros por aba, o perfil de afinidade, as medições de créditos e o controle de rolagem evitam trabalho redundante e reflows síncronos, preservando todas as funcionalidades.

## Navegação · 10.2.12

Em Coleções, listas longas mostram os primeiros cards enquanto os demais carregam automaticamente em lotes. Mudar de aba ou refazer a busca interrompe o carregamento anterior. Ao restaurar a posição de leitura, o painel monta a lista inteira para reencontrar o card correto.

O painel mede os créditos em conjunto e reutiliza a lista de volumes de cada coleção enquanto a tela está aberta. Em Autores, cada média considera as mesmas obras e consulta apenas as coleções vinculadas àquela autoria. Os dados e as preferências permanecem intactos.

## Créditos contextuais · 10.2.10–10.2.11

Os cards compactos apresentam os nomes completos que couberem e o contador `+N` de autorias ou empresas ocultas. A largura é recalculada ao redimensionar; o texto completo fica disponível no hover, no toque sobre um crédito truncado e para leitores de tela. Na Estante e em Coleções os créditos acompanham a capa em primeiro plano durante o baralho e retornam com a capa original. Em Coleções a editora/produtora segue a mesma ficha, sem atribuir a ela os créditos de outro volume. Boxes e edições também atualizam a autoria durante a troca de capa. Na ficha da coleção, `+N` abre a lista completa de autorias. Desde 10.2.11, a autoria e a empresa mantêm pelo menos o primeiro nome completo de cada campo: se os dois não couberem na mesma linha, a empresa aparece abaixo, com `+N` apenas para os demais nomes ocultos. Em larguras extremas, o primeiro nome pode quebrar a linha sem ser cortado.

A mudança é exclusivamente visual: não altera campos de autoria/empresa, ordenações, afinidade, Curadoria, Preços, Raridade ou Sync. Teste sintético: `node tools/testar-10210-creditos.cjs`.

## Links e boxes · 10.2.3

Em Editar Obra → Links, cole um ou mais endereços de produto, dê um título a cada opção e use a estrela para escolher a preferida. Para livros, mangás e quadrinhos, Comprar oferece buscas nas lojas sem link direto.

Em Editar Coleção → Boxes, escolha toda a coleção ou volumes específicos. Informe os links do box, o preço total opcional e, se quiser, uma capa do vault. Aplique e salve a coleção. O box aparece nas fichas vinculadas. Marcar o box como Tenho permite conferir os volumes e desfazer a aquisição.

Automático prioriza o box até a primeira aquisição entre os volumes incluídos. Somente box mantém o conjunto até completar a compra. Individuais mantém as recomendações avulsas. No Início dinâmico e em Recomendado, cada box prioritário ocupa um card com capas, autoria e preço próprio quando disponível. O ícone na cor da mídia substitui o prefixo Box no título exibido. No filtro de Curadoria, uma oferta individual não qualifica o box.

Na ficha da coleção, use **Box** para acessar as lojas, marcar a aquisição ou alterar a Wishlist. No editor, **Acervo → Nenhum** retira o box das recomendações sem excluir os links nem alterar os volumes. Clique em **Capa** para escolher uma imagem do vault em uma janela separada. A compra conjunta pela ficha oferece seleção e desfazer. A lupa no menu Comprar reúne as lojas que faltam. O menu do volume considera também os links herdados.

### Integração de compras

O Sync mantém os endereços individuais em `works.meta.shopLinks639`. Os títulos e as preferências opcionais ficam em `linkLabels102`. Em `collections.meta`, a presença de `purchaseBoxes102` com ao menos um item ativa os boxes. Cada item contém `id`, `title`, `isbn`, `members` (IDs das obras, lista vazia acompanha a coleção inteira), `links` (url, title, preferred) e `price` opcional em centavos de real. `boxMode102` aceita `auto`, `box` ou `single`. Cada box tem `owned` e `wishlist` próprios do perfil da coleção. A ausência desses campos nos dados antigos preserva a Wishlist implícita. O campo opcional `asin` é independente de `isbn`. O editor lê o ASIN da URL da Amazon BR e tenta resolver links curtos ao editar. Sem resposta, use o endereço completo ou o ASIN manual. As capas em `boxCovers102` ficam no vault local. Mantenha os dispositivos na versão 10.2.1 ou posterior antes de sincronizar os novos campos.

Na versão **10.2.5**, os boxes passaram a ser produtos comerciais independentes no motor de Curadoria e Raridade, com monitoramento automático de preços, histórico próprio, verificação de links, classificação de raridade, inteligência econômica frente aos volumes individuais e consumo direto no Início e em Recomendado. O preço manual cadastrado no box é preservado como referência alternativa quando não há preço automático verificado. Para testar a integração comercial, rode `node tools/testar-1025-boxes-curadoria.cjs`; para a interface, rode `node tools/testar-102-boxes.cjs`.

## Comprar · 10.1.3

Em Recomendado, as obras desejadas que você ainda não possui continuam elegíveis para Comprar em qualquer status de consumo, mesmo sem destaque. Os filtros de volumes e lançamento continuam valendo. Em caso de empate na ordenação Inteligente do Início e de Recomendado, o menor preço conhecido vem primeiro. Itens sem preço ficam por último entre os empatados.

## Interface · 10.0.6

Restaurados os hovers originais dos cards do Início, dos controles da obra em foco, do Oráculo e de Ecos. Os realces dos filtros de mídia, dos cabeçalhos e da navegação continuam disponíveis.

## Interface · 10.0.5

Os filtros de mídia usam a cor de cada categoria no texto, na borda e no ícone. No Início, os cabeçalhos das filas, as ações dos cards e os atalhos da obra em foco destacam o controle sob o cursor ou com foco pelo teclado. O realce é temporário e mantém a seleção e as cores dos indicadores.

## Interface · 10.0.4

Nas abas principais e na Validação, texto e ícones acompanham a cor do controle ao passar o mouse ou navegar pelo teclado. No Diagnóstico Preditivo, só os botões sem legenda exibem dicas. Nomes cortados mostram o texto completo ao passar o mouse.

## Diagnóstico Preditivo · 10.0.3

Em séries ordenadas, a previsão de uma obra sem nota considera os volumes anteriores avaliados pelo mesmo perfil. O detalhe **Histórico da Coleção** mostra a quantidade, a média e o peso. Sem posição ou histórico utilizável, em coleções independentes ou em obras já avaliadas, o ajuste é zero. A média dinâmica e os interesses recentes continuam como antes. A mídia não entra na previsão.

**Diagnóstico Preditivo** separa **Novas** (sem sinal de continuidade) de **Continuações**. O erro médio é a distância em estrelas e ±0,5 mostra a proporção dentro de meia estrela. Abra as seções para comparar extremos (≥ 4,5 e ≤ 2,5), confiança ou os resultados da previsão anterior e do controle fixo de 50%. Os controles só existem no diagnóstico.

- **Registradas** acompanha previsões locais capturadas antes do consumo e conferidas após a avaliação. O comparativo começa na 10.0. Os registros anteriores continuam em **Histórico**.
- Após validar, escolha **Simulação** ou **Registradas**. Abra **Validação** para comparar **Cronológico** e **Por amostras**. O recorte selecionado se mantém entre os dois métodos quando disponível. **Acima** e **Abaixo** mostram as maiores diferenças entre previsão e nota.
- **Validar histórico** simula as previsões com notas de dias anteriores, sem separar datas estimadas, sem preferências declaradas e com os metadados disponíveis hoje. Considera até 48 primeiras observações por narrativa (uma por narrativa, após cinco anteriores) e até 48 continuações no total. Os volumes de mesmo dia ficam fora do treino entre si. As séries podem ter muitos volumes correlacionados.
- **Temas** e **Tags** têm busca e páginas curtas. **Histórico** mostra o erro e os recortes do ano selecionado. Volte pela seta. Os ícones ao lado de **Validar histórico** abrem o guia, copiam o resumo ou o diagnóstico completo e exportam o arquivo local.
- Toque em **Novas** ou **Continuações** para abrir os extremos e a confiança. O anel mostra a parcela de previsões que ficou a até meia estrela da nota real. Os resultados registrados e simulados permanecem separados.

## Afinidade de Compra · 10.0.1

Quando o perfil já avaliou uma obra, a afinidade de compra usa essa nota no Início e em Recomendado. O selo, os filtros e a ordenação respeitam a nota mesmo sem aquisição ou após abandono. Edições vinculadas usam a nota da obra no mesmo perfil.

Obras sem nota continuam com a previsão. O Diagnóstico Preditivo preserva a estimativa independente para medir o erro.


## Idiomas e Episódios · 9.9.10

O Diagnóstico busca o **Idioma Original** de um impresso mesmo quando o **Idioma da Edição** já está preenchido. O ISBN identifica a edição, e o vínculo confirmado no Wikidata permite conferir a obra original. A prévia separa os campos e aceita idiomas múltiplos. A edição audiovisual específica, como uma dublagem, requer informação própria.

Quando só faltam datas de episódios de um anime com uma temporada e ID do MyAnimeList, o Diagnóstico verifica a identificação e consulta a lista de episódios diretamente pelo ID. Calendários históricos conferidos aparecem já na abertura local. Revise a sugestão em **Resolver**. A abertura preserva os dados da ficha.

## Conferência no Diagnóstico · 9.9.9

Abra **Sistema → Diagnóstico** para iniciar a conferência. A barra aparece logo abaixo do título, antes da contagem de fichas e das datas. Mostra o avanço de cada etapa, primeiro das fichas e depois das consultas. Ao terminar, mantém 100% visível. Fechar pausa a fila. Ao reabrir no mesmo aparelho, a conferência aproveita as consultas concluídas ainda válidas e retoma o que falta. Uma busca interrompida pode se repetir.

**Data de Autores** e **Datas de Lançamento** têm contadores próprios. A retomada acontece no Diagnóstico aberto, depois da conferência compartilhada, e usa as consultas válidas deste aparelho. Fechar interrompe as duas filas. O Obsidian pode ser reiniciado sem disparar buscas de datas. O botão **Consultar** permite solicitar uma nova rodada mesmo quando tudo já foi conferido.

Com o Diagnóstico aberto, você pode usar outra janela ou minimizar o Obsidian. As consultas prosseguem enquanto o sistema permite que o aplicativo execute. Fechar o Diagnóstico pausa o trabalho.

Em **Datas de Lançamento**, toque na contagem de falhas para ver as obras afetadas, a fonte quando conhecida e o motivo. **Retomar** tenta só as consultas pendentes. Depois de até três tentativas por obra, uma falha temporária fica para uma abertura posterior, respeitando os intervalos da fonte. Os resultados já válidos são mantidos.

A barra superior mostra o avanço da rodada. Durante uma espera, mantém o último avanço. Uma consulta agendada para outra ocasião não impede a conclusão em 100%. Esse percentual indica o fim da rodada, mesmo que a fonte não tenha confirmado todos os dados.

Confira a ficha, o campo, a proposta e a fonte. **Preencher** aplica em um clique os campos verificados da seleção ou, sem seleção, os verificados visíveis. Sugestões com dúvidas continuam disponíveis para revisão. Use **Desfazer Último Lote** para reverter o preenchimento.

O Sistema começa com Diagnóstico, Verificar Links, Otimizar Armazenamento e Exportar Acervo. A segunda linha traz Verificar Atualizações, Atualizar Catálogo, APIs e Backup e Recuperação.

## Fontes Integradas · 9.9.4

Use a busca habitual no cadastro, em **Completar Dados** ou na escolha da capa. O formato da obra e os identificadores disponíveis orientam a consulta. **Sistema → APIs** reúne a configuração de acesso. A busca separada do Google Books foi retirada.

A consulta de metadados também integra o Diagnóstico. Uma falha de uma fonte preserva os resultados das demais. As imagens são salvas no vault pelo fluxo de capas já existente. O aplicativo não desenha créditos, marcas ou identificadores na imagem. Veja [as regras por fonte](docs/fontes/limites-consultas.md).

## Idiomas, Duração e Fontes · 9.9.3

Em cada obra, **Idioma Original** identifica a língua da criação e **Idioma da Edição** registra a tradução ou versão que você tem. Por exemplo, um mangá em português mantém o japonês como original. Use **+** em cada coluna para incluir mais idiomas, inclusive em edições bilíngues. O editor preserva o idioma principal para versões anteriores. Os dados de um ISBN identificam a edição.

Para filmes, curtas e documentários já lançados, a consulta automática pode completar uma duração ausente com o maior tempo válido do Wikidata para a mesma obra. A ficha usa o resultado local e o próximo salvamento o registra com a fonte. Tempos manuais, estimativas, episódios e marcações de duração desconhecida ficam preservados.

Em **Completar Dados**, use o AniList para um anime ou mangá e o Google Books para uma edição. O [guia de configuração](docs/fontes/CONFIGURAR.md) explica como restringir a chave sem vincular faturamento. A consulta direta ao JustWatch foi retirada. A busca de metadados e pôsteres de cinema usa o TMDB quando configurado.

## Motor Contínuo de Curadoria · 9.9.0

O motor adaptativo reconhece destaques retidos (`heldOffers`) no planejamento de prioridades, renova ofertas de forma contínua (smoothing proativo com ritmo mensal automático pela Apify) e amplia a margem de retenção para 96 horas — garantindo continuidade contra viradas de dia, atrasos do GitHub Actions e quedas abruptas com trava anti-apagão e proteção financeira fail-closed.

## Preços e Curadoria · 9.8.19

Uma coleta parcial mantém os destaques ainda válidos no Início e em Recomendado, com o preço e a data originais. A fila diária conta as verificações do ciclo. A última referência de preço também fica disponível ao reabrir o aplicativo. Os prazos das promoções Steam e as referências manuais continuam independentes.

## Resumo da Sessão · 9.8.18

Na paleta de comandos do Obsidian, use **Phantasmagoria → Copiar Resumo da Sessão** para obter [tempos de abertura e contagens por mídia](docs/VALIDACAO-9812.md). A medição acompanha o uso normal, dura apenas até o plugin ser recarregado e não envia informações. A cópia só acontece por esse comando.

## Busca e Datas · 9.8.17

O Diagnóstico mantém a busca visível quando o teclado desloca a tela. Se uma consulta trouxer informações incompatíveis para o mesmo campo de uma temporada ou episódio, o Phantasmagoria descarta o valor em conflito e preserva os demais. Ao consultar a fundação ou o encerramento de um estúdio, o painel separa as datas que se aplicam só a uma razão social.

## Afinidades · 9.9.7

- A correção de créditos ou das notas individuais da narrativa invalida o modelo em memória. Painel e Sync voltam a calcular com as autorias do perfil.
- No teste cronológico, cada narrativa entra como alvo no primeiro dia com nota registrada. Só os volumes daquele dia compõem o resultado observado. O treino usa exclusivamente dias anteriores, mantendo volumes já avaliados mesmo quando houver continuações posteriores. Toda data válida é considerada real, inclusive a registrada por estimativa.
- A comparação com e sem tags agora reajusta o modelo de controle retirando as tags do treino e da previsão. Nas previsões prospectivas, os pares antigos ficam preservados no histórico e nas métricas gerais. A nova comparação de tags considera só pares capturados com os dois ajustes.
- A previsão não recebe peso por formato de mídia. A média dinâmica, os interesses recentes e o uso da afinidade pelas telas de recomendação permanecem como antes.

## Diagnóstico e Afinidades · 9.8.16

Em **Sistema → Diagnóstico**, o ícone de lista executa cinco verificações locais. O resultado mostra o total aprovado e identifica apenas as falhas. O teste funciona sem rede. Para consultar dados externos, use **Completar Dados** na ficha.

Em **Sistema → Afinidades**, o fundo e a borda dos cards acompanham o lilás da lua em **Meu Perfil** e o dourado do sol em **Perfil Dela**. A contagem de amostras usa o mesmo tamanho de texto do nome, em um tom mais suave.

Em **Completar Dados**, as consultas ao TMDB e ao IGDB reconhecem o formato brasileiro da data já digitada. A busca mantém o título da ficha. Se houver jogos homônimos, a prévia mostra o número do aplicativo na Steam quando disponível. Se os dados não permitirem diferenciar os jogos, a prévia solicita a conferência da plataforma, autoria ou data.

## Acesso ao TMDB e ao IGDB · 9.8.6

Abra **Sistema → APIs**. Configure uma vez em cada aparelho e vault. **Salvar acesso** usa o cofre de segredos do Obsidian. Se aparecer **Usar nesta sessão**, atualize o Obsidian para ter acesso persistente. Outros plugins instalados no mesmo vault podem ler o cofre. As credenciais ficam fora das fichas, do GitHub e do Sync do painel.

- **TMDB** recebe o token de leitura e busca a marca oficial automaticamente.
- **IGDB** aceita um token da Twitch até ele vencer ou ser revogado. Para emissão automática de novos tokens, configure uma vez o serviço pessoal opcional na Cloudflare.
- **Alterar → Remover acesso** desconecta apenas a fonte escolhida neste aparelho.

Veja o [guia de configuração](docs/fontes/CONFIGURAR.md). Nenhum serviço externo é criado ou contratado pela atualização.

## Exclusão de imagens · 9.8.5

A lista inicial de imagens sem vínculo usa uma conferência rápida. Antes de mover para a lixeira, o painel verifica outros documentos do vault e os arquivos de recuperação. Em caso de bloqueio, a própria linha mostra o motivo.

| Indicação | Como proceder |
| --- | --- |
| Referência em uma nota ou arquivo | Confira o vínculo no arquivo indicado. Se quiser manter a referência, preserve a imagem. |
| Cópia de otimização disponível | **Restaurar Original** recupera apenas aquela imagem e encerra a cópia temporária após conferir a restauração. A imagem continua no vault. Se ainda quiser excluí-la, use a lixeira outra vez. |
| Protegido pelo Registro Rápido ou pelo lote | Preserve a recuperação da importação. Não remova os registros de controle para liberar uma imagem. |
| A imagem mudou | Use **Reverificar** para obter a versão atual antes de decidir. |

## Diagnóstico · 9.8.4

Um alerta de autoria mostra o campo que falta. **Buscar Data** ao lado de **Data de nascimento** indica que o nascimento está pendente. **Buscar Retrato** indica uma pendência de imagem.

Para conferir uma imagem sem vínculo, use **Ver Retrato** ou **Ver Capa**. A lixeira ao lado atua em um arquivo por vez. Depois da confirmação, o painel verifica novamente as notas, os vínculos, as alterações no arquivo e as proteções de recuperação. Se houver conflito, a imagem permanece no lugar. **Resolver Tudo** não exclui imagens.

O menu **Sistema** concentra **Verificar Links**, **Otimizar Armazenamento** e **Backup e Recuperação**. A recuperação de vínculos de fichas está dentro de **Backup e Recuperação**.

## Pesquisa de metadados · 9.8.3

Em **Completar Dados**, um botão ao lado da lupa permite consultar o TMDB para filmes, séries e minisséries ou o IGDB para jogos. Você escolhe a obra e marca os campos vazios que deseja preencher. As consultas exigem acesso próprio. Sem configurar nada, a busca habitual continua disponível.

As consultas públicas elegíveis podem reaproveitar respostas por até cinco minutos em memória. A duração desse cache é independente do acesso salvo em **Sistema → APIs**.

Veja [como usar as fontes, os custos e as limitações](docs/fontes/README.md). Nenhuma assinatura, gasto no Apify ou mudança no agendamento decorre desta atualização.

## Catálogo e Diagnóstico · 9.8.2

O Diagnóstico sinaliza homônimos e pseudônimos que precisam de confirmação. Se duas pessoas tiverem o mesmo nome, a ficha mais completa deixa de ganhar preferência. O Sync preserva o vínculo anterior quando ele ainda identifica uma única pessoa entre as candidatas do mesmo perfil.

As verificações de ISBN, ISSN, “Sem ISBN”, códigos de produtos e quantidades de peças agora compartilham critérios entre cadastro, correção, Diagnóstico e envio. A busca do Diagnóstico volta à área visível com a redução da tela e os controles de toque ganharam espaço.

### Como proteger os identificadores locais

São códigos que mantêm a identidade de uma ficha quando seu arquivo muda de nome. O ponto de recuperação serve para repor códigos personalizados que se perderam depois da cópia.

1. Com os vínculos corretos, abra **Sistema → Backup e Recuperação → Vínculos Locais → Criar Ponto**. O recurso é opcional. Um ponto novo substitui o anterior. Se não houver identificadores personalizados elegíveis, não há nada a salvar.
2. Se perder esses identificadores, use **Conferir Ponto** no mesmo vault e aparelho. Selecione as fichas na prévia. Fichas alteradas, movidas ou com vínculo conflitante ficam de fora.
3. Para restaurar ou desfazer, pause a sincronização automática do GitHub e aguarde a gravação terminar. Confira o resultado antes de fechar a janela de vínculos, enquanto **Desfazer** está disponível. Retome a sincronização ao final.

O ponto depende do armazenamento local do aparelho. Ele só repõe identificadores personalizados ausentes. Não recupera o texto das notas, preferências, perdas anteriores à criação do ponto ou IDs do GitHub Sync. Mantenha o backup habitual do vault.

## Catálogo e Diagnóstico · 9.8.1

Ao cadastrar ou editar uma obra, o painel verifica se o ISBN já pertence a outra ficha do mesmo perfil. Se houver dúvida sobre uma edição, confira autoria, volume e editora no cadastro completo.

No Diagnóstico, adiar uma pendência mantém os outros campos disponíveis para revisão. **Reverificar** recupera o contexto da tela. Para procurar arquivos duplicados, abra **Sistema → Otimizar Armazenamento**.

## Estabilidade e integridade · 9.8.0

O editor preserva as referências de séries e jogos nas renomeações. O Diagnóstico abre capas sem vínculo, distingue mais motivos no relatório e volta a exibir a influência das tags. O índice temporário reaproveita leituras do acervo enquanto as notas permanecem iguais.

**Antes de sincronizar coleções abandonadas, atualize todos os aparelhos.** Versões anteriores podem rejeitar o novo campo de abandono por perfil. Consulte [Campos e vínculos](GITHUB-SYNC.md#campos-e-vínculos).

## Capas de coleções e temporadas

A capa escolhida manualmente tem prioridade. A seleção automática prioriza obras lançadas com imagem disponível e fora da Wishlist. A Estante prioriza o que está em andamento, seguido de jogos com Platina pendente, da primeira obra pendente na ordem da coleção e de obras pausadas. Se nenhuma dessas obras tiver capa, vale a primeira imagem disponível na ordem da coleção entre as obras lançadas, inclusive da Wishlist. Se ainda não houver capa, vale a primeira imagem disponível mesmo antes do lançamento. A imagem padrão só aparece quando não há capa utilizável.

Nas sequências narrativas, a capa volta à primeira obra quando toda a coleção está concluída. Se ainda há volumes na Wishlist, lançamentos futuros, lacunas ou publicação em andamento, a capa permanece na última obra concluída na sequência. Nas coleções independentes, prevalece a obra consumida mais recentemente segundo o histórico local. Em empate ou sem datas, vale a última na ordem da coleção. Avaliar uma obra não muda a ordem de consumo.

Na Estante, ao passar o cursor sobre uma coleção, o baralho percorre cada volume e mostra seu título. Volumes sem imagem usam a capa padrão da mídia e volumes com a mesma imagem mantêm posições distintas. Ao retirar o cursor, voltam a capa de destaque e o nome da coleção.

### Capas por temporada

Na edição da série, logo abaixo dos botões da capa, ative **Capas por temporada** e salve. Abra a engrenagem de cada temporada para escolher a imagem. A Estante empilha as capas como nas edições de livros. O destaque acompanha a temporada em andamento ou a próxima a assistir. Quando todas estão concluídas, a classificação compartilhada volta à primeira temporada e a classificação por temporada mostra a última assistida pelo histórico. Uma temporada anunciada ainda sem estreia mantém a anterior em destaque até o lançamento.

Na ficha, as capas se sobrepõem aos cards e ampliam ao passar o cursor. Com a opção ativa, o Diagnóstico dispensa a capa geral. Se faltar a imagem, a linha mantém o número. Quando nenhuma temporada lançada tem imagem, o destaque usa a primeira capa de temporada disponível, mesmo antes da estreia. Sem imagens de temporada, usa a capa geral. Desativar a opção preserva as escolhas no vault. As imagens e seus caminhos ficam fora do GitHub Sync.

## Editor do Diário · 9.4.3

Pensamento e Ideia usam a largura útil do modal, com título opcional e texto alinhados à esquerda. O contador permanece discreto; os botões de negrito e itálico foram removidos, conservando os atalhos Ctrl/Cmd+B e Ctrl/Cmd+I.

## Tags de coleções serializadas · 9.4.2

Em **Sequência Narrativa**, edite as tags na coleção. A lista é a mesma em todas as obras, mesmo quando os temas variam. A regra vale também para sequências detectadas automaticamente. A busca, as estatísticas e a afinidade usam os vínculos da coleção.

Em **Obras Independentes**, cada ficha mantém as próprias tags por padrão. Uma escolha explícita de compartilhamento continua válida nesse modo. A classificação de temporadas e episódios permanece disponível ao consultar essas partes. A atualização não apaga os registros individuais antigos.

## Descoberta por tags · 9.4.1

Para encontrar obras, procure uma tag ou um sinônimo no Acervo, em Coleções ou em Comprar. A busca aceita termos do título, autoria e tags na mesma consulta. Para exigir duas tags exatas, use `tag:romantasia + dragões`. Acentos e maiúsculas são opcionais. Os filtros atuais de tema, mídia e perfil continuam valendo.

Em Tags e no editor, selecione uma dimensão para explorar o vocabulário. A opção Todas restaura a lista. A versão 9.4.1 organiza 708 conceitos em 13 dimensões, incluindo Assuntos, Personagens e Tradições. O filtro reconhece o ID mesmo depois de uma mudança de nome. Em cadastros locais, também procura o nome e seus sinônimos. Termos sem correspondência ficam em Elementos. A dimensão organiza a lista e não muda o peso da tag na afinidade. O painel considera os nomes e sinônimos canônicos, as coleções compartilhadas, as edições e as partes, sem copiar vínculos.

No modo automático, cada perfil testa a afinidade por combinações de tags e por preferências específicas. Ambos os cálculos usam o que ainda falta explicar na nota depois dos demais atributos. Tags que sempre aparecem juntas contam uma vez. Uma única narrativa não basta para estabelecer preferência. A calibração compara o erro das duas alternativas e a previsão sem tags em cinco partições, com pelo menos dez amostras independentes. O cálculo por tag só vence se melhorar o erro em relação à alternativa e passar pelo critério de consistência. Quando nenhuma alternativa passa, as tags continuam disponíveis para busca com peso automático zero. O ajuste manual permanece independente.

## Sincronização

Se aparecer um aviso, abra **Sistema → Diagnóstico → GitHub Sync**. Confira a mensagem e quais fichas ou campos estão envolvidos. Preserve as alterações locais. Em caso de conflito, compare a base comum, o vault e o GitHub antes de confirmar a seleção.

O Sync usa os dados estruturados de `sync/`. O instalador usa `version.json` e os pacotes de `updates/`. Uma falha de sincronização, por si só, não exige percorrer pacotes ou ler as notas de versões anteriores.

## Raridade mensal

A [auditoria de raridade](CURADORIA.md#auditoria-mensal-de-raridade) considera todos os volumes desejados e ainda não adquiridos de cada perfil. O selo roxo identifica a edição exata. Para escassez no mercado, duas fontes comerciais independentes precisam confirmar a restrição. Um comunicado oficial pode comprovar que a editora tirou a edição de catálogo ou que o fabricante descontinuou o produto.

No Diagnóstico, a dica da barra de Raridade separa a conclusão da fila das classificações confirmadas. Um caso pode terminar sem veredito. O último selo confirmado pode continuar visível nesse intervalo, até completar 45 dias da verificação original. A dica discrimina esses selos preservados. Dados de uma versão anterior podem aguardar a próxima sincronização para exibir o detalhe.

## Início · Continuar e Comprar

Em **Início → Comprar → Filtros**, ajuste o **Preço Máximo (R$)** e a estrela roxa. A estrela acesa libera os raros apenas do teto e das faixas de afinidade. Com **Todos os Volumes** desligado, a ordem da coleção vale também para os raros. O painel mostra o primeiro volume ou as lacunas e o próximo volume. Com a estrela apagada, todos seguem os mesmos filtros.

A contagem acompanha a seleção. Toque em **Aplicar** para salvar tudo junto ou feche a janela para descartar as mudanças. Deixe o preço em branco para remover o limite. No modo Dinâmico, o teto considera preços verificados disponíveis e mantém as sugestões sem preço conhecido. O modo de compra continua em **Sistema → Preferências**.

Na 9.6.10, o preço aproximado usa exatamente a mesma cor, tipografia, tamanho, peso e espaçamento do preço regular em cada contexto. Apenas o símbolo ≈ e os detalhes do preço identificam a referência.

Na 9.6.9, os detalhes de afinidade apresentam Combinações Temáticas antes de Tags e Afinidades, sem a descrição redundante da influência e sem exibir 100% no título. Percentuais diferentes continuam visíveis. Os cálculos permanecem inalterados.

Na 9.6.8, os cartões de Compra/Curadoria/Recomendado e a faixa da ficha exibem as referências de orçamento de [references/manual-prices.json](references/manual-prices.json) apenas quando não há preço disponível confirmado. O valor aproximado é cinza e identificado como histórico, referência ou estimativa nos detalhes; é lido por um cache independente, sem alterar observações, estoque, ofertas, ordenação, raridade, filas ou o motor de Curadoria. A sincronização lê o arquivo de forma opcional e preserva o último cache válido em falha. Teste dedicado: `node tools/testar-968-referencias-precos.cjs core/main.js core/phantasmagoria.css`.

Na 9.6.7, a ordenação da Curadoria do Início combina oportunidade (50%), afinidade (40%) e prioridade de aquisição (10%); em Outros, oportunidade (90%) e prioridade de aquisição (10%). A seleção por subtipo e o motor de Curadoria permanecem inalterados.

Na 9.6.6, a afinidade deixa de utilizar características narrativas manuais. A classificação da obra utiliza temas e tags; os dados legados são preservados apenas para compatibilidade.

Na 9.6.5, a janela Tags da ficha permite criar um conceito diretamente da busca, inclusive com Enter. O nome vem preenchido; a definição é necessária. Nomes e sinônimos existentes reutilizam a tag canônica, e os temas não viram tags duplicadas. A nova tag entra na seleção como rascunho e, ao salvar, é gravada junto com os vínculos por uma única transação semântica. Fechar sem salvar não altera o vocabulário; obras com tags herdadas continuam a respeitar a coleção e as partes individuais.

Na 9.6.4, o selo da ficha retoma o tamanho de Recomendado e os três selos compartilham a animação de hover. A data do Oráculo realça o círculo lunar sem fundo retangular. Em Comprar/Curadoria e nos filtros do Início, Todos os Volumes segue a mesma convenção de Recomendado: apagado por padrão (primeiro, próximo e lacunas), aceso para liberar os demais volumes.

Na 9.6.3, as obras culturais sem avaliação exibem a previsão de afinidade na ficha. Os cartões de Compra/Curadoria do Início usam o mesmo selo em tamanho reduzido, no canto inferior esquerdo. O controle de sequência dos Filtros do Início é compacto; em Recomendado, o botão de lista numerada fica apagado por padrão (primeiro volume, próximo e lacunas) e aceso para mostrar todos os volumes. O motor de afinidade e as verificações comerciais permanecem inalterados.

Na 9.6.2, o Início oferece o filtro opcional Sequência da Coleção em cada caixa de Filtros, e Recomendado inclui o mesmo filtro à esquerda da busca. A aquisição segue o primeiro volume, as lacunas e o volume seguinte ao último adquirido, sem alterar a Curadoria, a Raridade ou as sugestões de consumo. Restaurar Filtros fica no extremo direito.

Na 9.6.1, a faixa de preço da obra não exibe mais dicas redundantes ao passar o mouse; os detalhes continuam acessíveis pelo clique/toque e a rotulagem acessível é preservada.

Na 9.6.0, a página da obra desejada apresenta uma faixa discreta entre os indicadores e a sinopse: o preço validado de Curadoria ou o último preço regular, loja, condição e Raridade vigente. A indisponibilidade observada é específica da loja; quando não há dados, a faixa não aparece. Toque no preço para consultar os detalhes e, quando houver destino confirmado, abrir a oferta. Nenhuma alteração no motor de pesquisa, API, resultados de Curadoria ou Raridade.

Na 9.5.10, a capa principal da página de obra e o retrato principal da página de autoria permanecem na cor original, independentemente de situação, acervo ou falecimento/descontinuação. O acinzentamento de cartões nas listas é preservado. Em Recomendado, Menor Preço e Maior Preço incluem as observações válidas de preço regular sem destaque, mantêm os itens sem preço confirmado por último e usam o mesmo preço exibido no cartão.

Na 9.5.9, os cartões elegíveis do Início exibem a estrelinha roxa de Raridade confirmada e vigente, inclusive na Curadoria. A seleção das obras, preços e regras de classificação permanecem inalterados.

Na 9.5.8, os botões de Sistema foram reordenados, as abas mantêm larguras estáveis e os filtros de Recomendado respeitam a largura disponível. Os preços regulares dos cartões usam uma tonalidade suavizada da cor do cartão.

Na 9.5.7, com a Curadoria ativada, itens da Wishlist sem destaque mostram o último preço verificado e a loja em **Comprar**, em **Recomendado** e na página da obra. Passe o mouse sobre o preço ou mantenha o dedo nele para ver a data da verificação. O preço regular não recebe estrela nem muda a ordem das sugestões. Se a última verificação indicar indisponibilidade, o valor anterior fica oculto.

A [Curadoria diária](CURADORIA.md#confirmação-diária-dos-destaques) começa pelos destaques da rodada anterior nos dois perfis. Uma oferta comum sai do painel em até 24 horas se faltar nova confirmação. Só uma promoção oficial da Steam Brasil com término confirmado pode permanecer até o prazo informado. Se a loja publicar apenas o dia, a oferta volta para conferência no começo desse dia em São Paulo.

Em **Início → Comprar** e **Recomendado**, os cards mostram um motivo curto. **Afinidade Temática** indica um tema e **Sinergia Temática** indica uma combinação de temas. **Afinidade por Tags** e **Autor Favorito** seguem o mesmo padrão. Os motivos aparecem sem nomes de temas, mídias ou prefixos de coleção.

Quando a sugestão de compra é começar uma coleção, o card mostra apenas **Iniciar Coleção**. A afinidade continua contando para a ordenação. **Continuar Coleção** e **Completar Coleção** também aparecem como motivos independentes.

Em **Recomendado**, a lista vai da maior para a menor afinidade, inclusive com **Curadoria**, **Raridade** ou ambas selecionadas. Edições e volumes entram na mesma ordem. Itens sem afinidade ficam no fim. **Menor Preço** e **Maior Preço** continuam ordenando pelas ofertas.

**Continuar** indica a próxima obra disponível de uma sequência iniciada, respeitando as lacunas de leitura. Em **Continuar**, a legenda **Platina** fica em cinza e a cor da barra e do percentual acompanha o card.

Em **Comprar** e **Curadoria**, a bolinha cinza **Sem Afinidade** seleciona LEGO, Figures e obras sem pontuação. Você pode combinar essa opção com as demais faixas. **Todas** limpa a seleção de afinidade e preserva os filtros de mídia. Para conferir quais volumes entram nas pesquisas de preço, consulte as [regras da Curadoria](CURADORIA.md).

## Estatísticas

Ao abrir Estatísticas, **Meu Perfil** vem selecionado. Com os dois perfis habilitados, a ordem é **Meu Perfil → Ambos → Perfil Dela**. Você pode alternar entre eles sem sair da tela. A média e a distribuição das avaliações respeitam o perfil, a mídia e o período. **Tudo** inclui obras avaliadas mesmo sem histórico. Ao selecionar um período, a exibição considera as obras com atividade nele.

## Registro Rápido e ChatGPT

Em **+ → Registro Rápido**, use **Copiar Pedido**. O pedido identifica quais alterações podem seguir pelo GitHub Sync e quais dependem de importação local. Para um pacote local, use **Abrir JSON**, confira a prévia e confirme a seleção. Evite reenviar por JSON uma ficha que já chegou pelo Sync.

Para resolver pendências em conjunto, use [Copiar Pedido no Diagnóstico](IMPORTAR.md#pedido-do-diagnóstico). Nas correções locais, você pode preencher só os dados confirmados. Para autorias e estúdios, a prévia também aceita a marca de nascimento ou fundação desconhecida. A [referência de campos](IMPORTAR-REFERENCIA.md) detalha o formato local e a [edição em lote](IMPORTAR-REFERENCIA.md#correção-pessoal-e-edição-em-lote-280).

## Situação das coleções

Uma obra abandonada fica resolvida para a coleção e sai do cálculo da barra. O histórico individual permanece intacto. Se todas forem abandonadas ou houver abandono manual da coleção, ela permanece **Abandonada**. Para ficar **Em dia**, é preciso concluir as obras disponíveis e resolver as lacunas conhecidas. Pré-vendas e lançamentos futuros não impedem esse estado.

## Capas e retratos

A pilha mostra primeiro a capa principal da coleção. Use o ícone de imagens na edição da coleção para escolher outra. A ficha mantém as cores originais da obra abandonada ou do autor falecido. As imagens ficam no vault. Para corrigir lacunas, use **Sistema → Diagnóstico → Completar Imagens**.

## Sinopses

Use o campo **Resumo** para a sinopse. Confira os [critérios para sinopses e títulos alternativos](IMPORTAR-REFERENCIA.md#sinopses-e-títulos-alternativos) e os limites das [fontes consultadas](FONTES.md).

## Taxonomia de temas

Consulte a [taxonomia de temas](IMPORTAR-REFERENCIA.md#taxonomia-definitiva-de-temas-obrigatória-na-classificação) para classificar uma obra e as [regras de tags](GITHUB-SYNC.md#tags-no-github-sync--81) para trabalhar com conceitos e herança.

## O coração

O coração antes de **Início** alterna entre o seu acervo e a visão conjunta. Cada perfil mantém suas notas e seu histórico. A visibilidade no painel não restringe o acesso aos arquivos do vault. O Diagnóstico considera os dois perfis.

## Atualizar

Ao abrir **Verificar Atualizações**, o painel pausa o GitHub Sync. A consulta da nova versão começa imediatamente. Se já houver uma gravação em curso, a instalação aguarda sua conclusão e prossegue sozinha. Fechar a janela sem instalar retoma a sincronização automática se ela estava ligada. As mudanças pendentes continuam na fila. Após instalar, reabra o Obsidian para carregar a nova versão e retomar o Sync.

1. Salve os rascunhos e faça uma cópia completa do vault, incluindo `.obsidian` e os anexos. Aguarde o fim da sincronização e feche o vault nos outros aparelhos.
2. Abra **Sistema → Verificar Atualizações → Instalar Atualização**. Confira o destino e mantenha o Obsidian aberto até terminar.
3. Reabra o aplicativo e confira **Sistema → Documentação** e **Diagnóstico → Testar Funções**. Se partir de uma versão anterior, siga as etapas oferecidas pelo instalador.

Para a primeira instalação, use um vault com o painel e o atualizador configurados. Os arquivos deste repositório não incluem o vault.

## Recuperar

Se o instalador detectar divergências, guarde suas modificações. Confira a versão em **Sistema → Backup e Recuperação** antes de restaurar e reiniciar o aplicativo. O backup do painel cobre o sistema. A recuperação de fichas, anexos ou históricos depende da cópia completa do vault.

## Manutenção

### Extensão de leitura · 10.3.8

Curto e Longo são metatemas calculados pela paginação total da edição, sem considerar o saldo de leitura. As obras individuais usam o início de Longo em 300 páginas para livros, contos e poesia (60 pág/h, 5h) e 360 páginas para mangás e quadrinhos, graphic novels e webtoons (180 pág/h, 2h). Os volumes conservam a própria classificação; o cartão de coleção calcula sua extensão agregada separadamente.

Coleções de leitura passam a Longo a partir de 15h: 900 páginas de livros ou 2.700 páginas de mangás ou quadrinhos. Em coleções mistas, some a duração de cada volume pela sua mídia. Preserve a estimativa existente quando faltarem volumes ou páginas; sem evidência suficiente, não classifique como Curto. Os demais formatos continuam com suas regras anteriores.

A classificação visual não altera dados do acervo nem o sinal histórico de duração utilizado pelo motor de afinidades. Seus cálculos e os testes preditivos mantêm os cortes anteriores, inclusive o agrupamento serial. As classificações automáticas não devem ser enviadas como temas manuais pelo Sync.

### Estante · 10.2.9

As capas de coleções na Estante têm o mesmo tamanho das capas avulsas. Ao passar o mouse, os volumes se alternam mantendo esse tamanho na frente do baralho.

### Consultas Automáticas · 9.8.11

Em **Sistema → Diagnóstico**, use **Ativar** uma vez por dispositivo. Se aparecer **Pausar**, a fila já está ativa. A atualização preserva sua escolha. Com o Obsidian aberto, visível e conectado, a fila procura novas pendências e renova as consultas vencidas.

O estado aparece ao lado de **Consultas Automáticas**. **Em Dia · 85/85 Verificadas** indica que as 85 consultas elegíveis têm uma verificação válida, inclusive as que voltaram sem resultado seguro. O total varia com o acervo. Uma consulta pode abranger vários episódios e uma ficha pode ter buscas separadas de datas e metadados.

**Novas fichas** recebem os campos vazios de editora, idioma e, quando aplicável, páginas no cadastro manual e no cadastro pela busca. A conferência usa ISBN, título, autoria e volume de edições verificadas. O preenchimento local independe da fila. O limite atual é de 28 edições. A paginação divergente de um volume fica para revisão.

**Fichas existentes** continuam com prévia. Use **Reverificar** e procure **Preencher**. O botão aparece quando há campos elegíveis nas linhas visíveis ou na seleção. Ele reúne as sugestões verificadas em um lote, incluindo o ID de jogos com um único link da Steam cujo endereço contém o título correspondente. Confira os valores e a origem antes de confirmar. Use **Desfazer** para reverter o último lote. O registro de revisão fica no dispositivo.

**Outros identificadores** ficam para revisão. A fila local pode sugerir ISBN, ID do IMDb e código de fabricante para LEGO ou Figures. Em jogos anunciados para PC com ID da Steam, a data pode ser conferida pelo identificador. A consulta preserva a ficha e a confirmação é separada do consumo.

**Temas e Tags** têm sugestões opcionais com trechos da própria sinopse. A escolha só muda a seleção do editor. A gravação segue os controles da ficha. As outras sugestões continuam disponíveis para avaliação individual. [Critérios, amostra e limitações](docs/ROADMAP.md#onda-4--atualização-autônoma).

### Retratos sem vínculo · 9.8.8

Use a lixeira no aviso do retrato e confira o nome do arquivo. A confirmação move a imagem para a lixeira local do vault. Uma menção ou link de registro no relatório gerado **Autoria e imagens** pode deixar de abrir. O texto do relatório é preservado. Imagens incorporadas ou usadas em fichas e outras notas continuam protegidas.

### Afinidades · 9.7.5

A média automática de autoria considera somente créditos com avaliações disponíveis no perfil, excluída a própria narrativa. A estrela continua independente. A média dinâmica permanece igual.

O ajuste de interesse na ordem usa 45% de temas sem Curto e Longo, 30% de tags e 25% de autoria em comum. Exige similaridade de pelo menos 25%, considera até 120 dias com meia-vida de 45 dias e limita o desvio por narrativa a ±0,75. Abandonos têm metade do peso somente nesse ajuste. O total fica entre −0,15 e +0,15. A prioridade final de compra mostra a ordenação após recência, pendências e risco. A validação cruzada desliga recência e o teste cronológico a mantém.

### Afinidades · 9.7.3

A previsão usa a média automática por autoria e perfil, com uma nota por narrativa independente. A diferença para a média aprendida recebe peso n/(n+8), dividido entre os créditos. Obras avaliadas excluem a própria narrativa. A estrela é um bônus separado que diminui com o histórico. O formato não gera ajuste direto nem linha na composição. O campo de mídia permanece zerado para compatibilidade com o Sync.


Leia as [orientações de trabalho](AGENTS.md) e fixe uma revisão de `main`. Na mesma revisão, obtenha [version.json](version.json), [core/](core/), o [verificador](tools/verificar.mjs), sua [biblioteca](tools/lib/versao.mjs) e apenas o pacote que chega à versão atual. Rode `node tools/verificar.mjs` na raiz do projeto. Se faltar um arquivo ou houver divergência, confira a revisão e o arquivo indicado antes de prosseguir.

- **Erro de Sync** — examine o erro e os dados afetados. Para verificar a estrutura remota, siga o [diagnóstico do Sync](GITHUB-SYNC.md#diagnóstico-e-recuperação). Para investigar o código, abra diretamente [core/main.js](core/main.js).
- **Mudança do plugin** — com a revisão de origem em `HEAD`, edite o código em `core/`, deixe o publicador sincronizar `src/` e consulte os [grupos de testes](tools/README.md) com `node tools/testar-grupo.cjs --listar`. Execute os grupos afetados. Preserve os números de versão em `main.js` e `manifest.json`. Antes do commit, rode `node tools/publicar-core.mjs X.Y.Z` com a versão de destino. O [gerador local](tools/publicar-core.mjs) troca as versões e gera o pacote, o índice e `core/integridade.json`. Se preferir editar os módulos, remonte o núcleo antes de publicar com `node tools/build-core.mjs`. Se os dois lados divergirem ou a divisão for ambígua, preserve ambos e reconcilie as alterações. Confira a árvore final com `node tools/build-core.mjs --check`, `node tools/verificar.mjs` e `node tools/testar-publicacao.mjs`. Inclua os módulos modificados de `src/` no mesmo commit. Teste a instalação e a recuperação em uma cópia da versão anterior.
- **Publicação** — envie juntos o núcleo, o pacote, o índice de versões e a documentação atualizada. Preserve os pacotes que ainda ligam instalações antigas à versão atual. Mantenha dados privados e backups fora do repositório.
- **Auditoria do instalador** — reserve `node tools/verificar.mjs --completo` para a revisão de todos os pacotes em uma cópia local que os contenha.

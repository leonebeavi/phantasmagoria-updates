# Phantasmagoria · Plano de evolução

## Créditos contextuais · 10.2.10–10.2.11

- Apresentação centralizada de autorias e empresas nos cards compactos, com nomes completos e `+N` conforme a largura, acesso ao texto integral e atualização pela capa dianteira do baralho sem modificar a seleção de capas.
- A 10.2.11 reserva um nome completo por grupo de créditos; quando não cabem juntos, distribui em linhas adaptativas, sem ocultar todo o campo atrás do contador.
- Teste sintético de contagem, largura estreita e larga, metadados por obra, troca/restauração de capa e preservação dos dados; teste de ordenação de Estante. Conferência visual em Obsidian/iPad pendente.

## Afinidade de Compra · 10.0.1

- Nota do perfil aplicada ao selo, aos detalhes, aos filtros e à prioridade de compra. A previsão continua disponível para avaliação do motor.
- Testes de regressão cobrem edições, perfis, abandono, ordenação e abertura do selo por clique e toque.

## Idiomas e Episódios · 9.9.10

- O Diagnóstico verifica lacunas de idioma original e de edição separadamente. Os resultados exigem identificação segura e preservam os idiomas já cadastrados.
- Animes de temporada única com código confirmado podem consultar episódios diretamente. O catálogo local cobre duas grades japonesas históricas, incluindo numeração de TV diferente da edição completa.

## Consultas em Segundo Plano · 9.9.9

- O Diagnóstico aberto mantém as verificações ao trocar de janela ou minimizar o Obsidian. Fechar a janela do Diagnóstico preserva os resultados concluídos.
- As consultas de lançamento têm tentativas limitadas por obra. A contagem de falhas mostra os detalhes locais sob demanda. As falhas não contam como consultas concluídas.

## Datas no Diagnóstico · 9.9.8

- A barra superior conserva o progresso durante esperas e conclui a rodada independentemente das tentativas futuras. As duas linhas de datas mantêm suas próprias contagens.
- A abertura do Diagnóstico retoma as consultas pendentes de pessoas, estúdios e lançamentos. Fechar interrompe novas solicitações e descarta respostas tardias. A inicialização do plugin não retoma essas consultas.
- Autoria pode ser confirmada por um vínculo explícito do Wikidata com uma obra do acervo. TMDB, AniList e IGDB complementam lacunas de lançamento sem substituir a estreia brasileira no cinema.

## Progresso do Diagnóstico · 9.9.6

A barra aparece desde a abertura e permanece acima do resumo das fichas. Mostra a etapa atual e a contagem, indica pausas e mantém a conclusão visível mesmo com resultados em cache.

## Diagnóstico · 9.9.5

- Concluído. Conferência ao abrir, progresso por aparelho, pausa ao fechar e retomada das pendências. Campos verificados podem ser aplicados em um clique, com prévia e possibilidade de desfazer.
- Próxima etapa. Medir a cobertura e a precisão das sugestões por fonte e por campo, usando as decisões locais para identificar lacunas recorrentes e reduzir consultas inconclusivas.

## Fontes Integradas · 9.9.4

- [x] Integrar Google Books à pesquisa de edições e ao cadastro por ISBN, retirando a consulta avulsa de Sistema.
- [x] Integrar as quatro fontes à busca de capas e à consulta de metadados nos formatos correspondentes. Manter os identificadores técnicos fora da arte.
- [x] Cobrir falta de credencial, cota, conflito de edição e mudança de ficha entre busca e aplicação com respostas simuladas.

## Catálogo · 9.9.3 · 30/12/2026

- [x] Distinguir idioma de origem e de edição em fichas, rascunhos e na sincronização. Preservar o idioma principal de registros anteriores.
- [x] Aceitar mais de um idioma original confirmado no Wikidata. Manter a edição impressa independente de datas e idiomas da obra de origem.
- [x] Para filmes, curtas e documentários identificados, aproveitar a maior duração válida do Wikidata em lacunas. Na amostra de 12 filmes, seis valores diferem das referências de outras fontes. A escolha da duração maior é uma preferência, sem confirmação da montagem assistida.
- [x] Incluir consulta individual de anime e mangá, remover a rota direta do JustWatch e restringir a consulta de volumes no Google Books ao acesso configurado. Ver [fontes](fontes/limites-consultas.md).
- [ ] Conferir o acesso do projeto pessoal à Books API, as cotas efetivas e os resultados reais após configuração. As verificações de integração usam respostas simuladas.

## Histórico

**Ciclo 9.8.19 · 30/12/2026**

**Correção de Curadoria** · A publicação preserva os destaques vigentes entre rodadas e confere os preços e destinos antes de gravar. O aplicativo mantém uma cópia local compacta para reaberturas. As suítes cobrem a virada de dia, a validade e a separação dos perfis.

**Situação** · 42 dos 46 itens das cinco ondas estão concluídos. A Onda 4 tem os 15 itens desta lista entregues no núcleo. A Onda 5 foi concluída com a remoção do coletor VTEX em uma entrega separada do catálogo. As frentes independentes não entram nesta contagem.

**Conferência em uso na 9.8.18** · A compatibilidade das coleções foi confirmada. Um ensaio de sincronização com dois clientes verificou retomada e abandono simultâneos em perfis distintos. O [resumo local da sessão](VALIDACAO-9812.md) reúne os tempos do editor e do Diagnóstico e os resultados das consultas manuais ao TMDB e ao IGDB. O comando da paleta copia apenas as contagens e os tempos por categoria, com versão e tipo de aparelho. Nenhuma ficha é gravada pela medição.

**Busca e Datas na 9.8.17** · A busca acompanha deslocamentos da área visível sem redimensionamento. No Chromium, o teste reproduziu o corte do campo antes da correção e confirmou foco, seleção, rolagem e limpeza dos eventos ao fechar. Falta a verificação no iPad. Consultas de temporadas e episódios descartam conflitos por campo no TVmaze e no Jikan. A consulta de organizações separa os eventos ligados a um nome anterior. A [amostra ampliada](fontes/limites-consultas.md#amostra-de-temporadas-e-organizações) encontrou 36 correspondências exatas, duas parciais e duas divergentes entre 40 campos públicos.

**Afinidades e Cadastro na 9.8.16** · A borda e o fundo dos cards acompanham o lilás da lua e o dourado do sol. O cadastro consulta uma vez os detalhes de cada ID do TMDB, distingue jogos homônimos no IGDB e reconhece datas brasileiras já preenchidas ao buscar a autoria.

**Interface na 9.8.15** · Os cards de Afinidades distinguem os perfis por nome, símbolo e cor. A contagem mantém o tamanho da fonte do nome. O cálculo e os dados dos perfis permanecem iguais.

**Interface na 9.8.14** · O Diagnóstico exibe apenas o total das verificações locais e eventuais falhas. Testes com pesquisas de exemplo e medições de tela saíram do plugin. A validação de consultas no aparelho usa o fluxo real de cadastro. A faixa de Afinidades ocupa a largura completa de Sistema.

**Interface na 9.8.13** · O Diagnóstico reúne os resultados em dois resumos expansíveis. Tempos e contagens de pesquisa ficam na cópia local. O painel de Afinidades reúne as contagens por perfil em uma faixa compacta. Nas datas de impressos, uma resposta vazia de outra fonte não transforma uma falha temporária em ausência de data por sete dias.

**Verificação local na 9.8.12** · O Diagnóstico registra tempos de abertura na sessão. Em Testar Funções há testes de tela, acesso ao TMDB e IGDB e cópia de um resumo local. A medição de [temporadas e organizações](fontes/limites-consultas.md#amostra-de-temporadas-e-organizações) encontrou 14 datas exatas, uma parcial e uma divergente entre 16 campos.

**Próximas verificações** · [Conferência no Obsidian](VALIDACAO-9812.md) para medir abertura, testar toque e teclado, conferir retratos e validar TMDB e IGDB no iPad após reabrir. Use a [revisão de fontes](fontes/limites-consultas.md) antes de integrar outros serviços.

Este documento acompanha as decisões de produto, as entregas verificáveis e o trabalho em aberto. A versão publicada está em [version.json](../version.json). Para instalar ou recuperar o painel, consulte o [guia principal](../README.md).

## Configuração das fontes · 9.8.6

[Base 9.8.5](https://github.com/leonebeavi/phantasmagoria-updates/commit/4c58b91e30308ea02fee7121cfcb0ae0fbfa13d9) · [Guia de configuração](fontes/CONFIGURAR.md)

- [x] Separar a configuração da pesquisa. Salvar cada acesso no cofre local do Obsidian e permitir sua remoção individual. Retirar o prazo de 30 minutos.
- [x] Obter e validar a marca oficial do TMDB automaticamente. Reutilizar a cópia local nos créditos.
- [x] Oferecer emissão automática de tokens do IGDB por um Worker pessoal opcional. A instalação e a ativação ficam a cargo do titular.
- [x] Verificar o pacote, 43 testes sem interface e 9 suítes de interface com dados sintéticos. Cobertura de reinício, avanço do relógio, revogação, falhas de rede, marca e renovação.
- [ ] Confirmar com uma consulta real por fonte, reabrir o Obsidian e verificar no iPad. Nenhuma credencial de produção foi usada nos testes.

Esta entrega continua na Onda 3. Permanecem os mesmos limites de preço e os agendamentos de Curadoria e Raridade.

## Diagnóstico e acesso às fontes · 9.8.5

[Base 9.8.4](https://github.com/leonebeavi/phantasmagoria-updates/commit/78ff59a4c18c49f901e0bf7ebf083279d7e07087) · [Configurar TMDB e IGDB](fontes/CONFIGURAR.md)

- [x] Diferenciar, na linha da imagem, uma referência em outro arquivo, uma proteção do lote e uma cópia da otimização. Evitar confundir nomes parecidos ou extensões diferentes na conferência individual.
- [x] Testar a restauração isolada de um original sem excluir a imagem. Para arquivos novos do Registro Rápido, permitir a lixeira somente após conferir conteúdo, ausência de vínculo e compatibilidade com o desfazer.
- [x] Documentar cadastro e geração do token de aplicativo da Twitch fora do vault. Credenciais reais não fazem parte dos testes.
- [ ] Conferir no aparelho os dois retratos que tiveram a exclusão bloqueada. Validar cada API com uma consulta real antes da Onda 4.

## Correção de interface · 9.8.4

[Base 9.8.3](https://github.com/leonebeavi/phantasmagoria-updates/commit/18b9a3c141ee27014cb8fffe391f0e03f4dfb46c) · [Verificações](../tools/README.md#regressões-da-984-e-985)

- [x] Oferecer lixeira individual também para retratos sem vínculo, inclusive SVG, com confirmação e verificação dos vínculos no momento da ação.
- [x] Distinguir nascimento e retrato nas pendências de autoria. Reconhecer caminho e link interno para a mesma imagem.
- [x] Remover do Diagnóstico os atalhos duplicados, blocos recolhíveis e explicações de manutenção. Mover Vínculos Locais para Backup e Recuperação. Abrir TMDB e IGDB em janelas próprias.
- [ ] Conferir no aparelho a leitura dos retratos e o uso por toque. Não apagar arquivos reais para testar.

**Preferência de interface** · Usar rótulos curtos e ações diretas. Evitar textos recolhíveis, parágrafos de instrução e atalhos repetidos. Manter ajuda extensa na documentação. Preservar confirmações de exclusão, mensagens de erro e créditos obrigatórios.

## Como retomar

1. Leia [AGENTS.md](../AGENTS.md) e o início de [IMPORTAR.md](../IMPORTAR.md). Fixe a revisão atual de `main` e confira o índice e o manifesto antes de editar.
2. Comece pelo próximo item aberto da frente autorizada. Compare o código atual com as evidências abaixo. Separe problemas reproduzidos de hipóteses.
3. Faça uma entrega pequena que possa ser revertida. Registre a versão, os testes e os limites aqui no mesmo commit da mudança. Acompanhe o GitHub Actions. Registre separadamente a confirmação em aparelho.
4. Preserve os dois perfis, os IDs e o histórico. Correções retroativas do acervo exigem prévia, seleção e desfazer. Use dados sintéticos nos testes. Mantenha credenciais e conteúdo privado fora do repositório.

## Etapa zero · Linha de base

- [x] Fixar a [base 9.7.9](https://github.com/leonebeavi/phantasmagoria-updates/commit/71231022926d696a9dfcf57f509675a46f56a93f) e verificar os dez módulos, o núcleo, o recibo e a atualização de entrada. A auditoria inicial avaliou a 9.7.0. Nenhuma onda foi presumida entregue.
- [x] Reavaliar os 13 achados por domínio. A tabela distingue os pontos corrigidos dos que ainda precisam de reprodução.
- [x] Definir proteções contra perda de vínculos, mistura de perfis e exposição de texto livre. Estabelecer uma medição repetível com 2.000 notas sintéticas.
- [x] Separar as mudanças do catálogo das rotinas de preço e raridade. Registrar restrições de custo e possíveis integrações.

| Ref. | Constatação ou hipótese a validar | Encaminhamento |
| --- | --- | --- |
| P01 | Identidade de obras e autorias. Homônimos e pseudônimos sem evidência suficiente ficam para revisão. Créditos anteriores inequívocos são preservados por perfil. | 9.8.2 |
| P02 | O estado de abandono da coleção e os vínculos de obras não eram tratados de forma uniforme. | 9.8.0 |
| P03 | O visualizador de capa sem vínculo chamava um método inexistente. | 9.8.0 |
| P04 | Motivos do Diagnóstico passavam a uma categoria genérica na exportação. | 9.8.0 e revisão contínua na onda 2 |
| P05 | Onze grupos de alertas cobertos. Critérios comuns para datas, notas, progresso, ISBN, ISSN, “Sem ISBN” e campos de produtos. | 9.8.2 · ampliar por campo conforme necessário |
| P06 | Decisões novas são associadas ao campo da ficha. Chaves antigas são consultadas quando ainda válidas. | 9.8.1 |
| P07 | O preenchimento varia por mídia e campo. Medir cobertura antes de automatizar novas decisões. | Ondas 3 e 4 |
| P08 | [Fontes oficiais e custos](fontes/README.md), reaproveitamento de consultas e duas integrações opcionais. Ainda há rotas antigas sem garantia de estabilidade. | 9.8.3 · validação externa pendente |
| P09 | Pedidos conferidos por identidade e conteúdo. Ponto opcional para recuperar identificadores locais personalizados em fichas intactas. | 9.8.2 · mesmo aparelho e vault |
| P10 | Leituras repetidas do catálogo e da inspeção. O índice reduz o trabalho em consultas sucessivas. | 9.8.0 · medição em aparelho aberta |
| P11 | Busca e seleção no Diagnóstico com espaço reduzido pelo teclado. Controles de toque ampliados. | 9.8.2 · conferir no iPad |
| P12 | Três funções sem referências foram retiradas. Campos, migrações e regras antigas precisam de prova de desuso. | 9.8.0 e onda 5 |
| P13 | Ações de links e armazenamento em Sistema. Vínculos Locais dentro de Backup e Recuperação. Lixeira individual de retratos e capas no Diagnóstico. | 9.8.4 |

## Onda 1 · Estabilidade e desempenho

**Implementação 9.8.0** · [Guia de testes](../tools/README.md) · [Sincronização](../GITHUB-SYNC.md)

- [x] Abrir a capa sem vínculo na própria janela de visualização, preservando clique e toque.
- [x] Identificar motivos de histórico, duração, episódios, datas, tags e produtos repetidos no relatório. Omitir detalhes livres, caminhos e mensagens de erro.
- [x] Corrigir a explicação das tags no Diagnóstico Preditivo com o motor unificado, sem alterar a pontuação.
- [x] Sincronizar abandono e retomada de coleções por perfil. Reutilizar validação de dados equivalentes durante uma reconciliação e validar novamente dados modificados.
- [x] Preservar referências de jogos, expansões e séries em renomeações. Conferir mudanças concorrentes e desfazer desvinculações se a exclusão no editor falhar. Limpar classificações por parte ao sair de mídia seriada.
- [x] Remover três funções sem uso e introduzir índice temporário por instância, invalidado por eventos do vault. Manter as conferências de escrita e exportação.
- [x] Integrar testes de regressão ao grupo `sync` e validar a atualização incremental a partir da 9.7.9.

### Limites da validação

No ensaio com 2.000 notas, nove consultas exigiam nove varreduras. Na primeira passagem com índice, exigiram uma. Na repetição sem alterações, nenhuma. A leitura de documentos no Diagnóstico passou de 2.000 na primeira inspeção para zero na repetição. Os tempos variam por equipamento e o ensaio não renderiza a tela. No caso simples de sincronização, houve uma validação integral. Conflitos e normalizações podem exigir verificações adicionais.

- [ ] Medir abertura completa do editor e do Diagnóstico no iPad, com e sem dados já carregados. A 9.8.18 separa a primeira abertura das reaberturas por orientação. Falta uma medição no iPad em condições comparáveis para avaliar a meta de redução de 50%.
- [x] Confirmar a atualização nos dispositivos antes de compartilhar o novo campo de abandono. Em 30/12/2026 foi confirmado que todos os clientes participantes abriram a versão 9.8.0 ou superior. O status continua separado por perfil no Sync.
- [x] Atualizar os cenários antigos de afinidade manual e protocolo 8.1.5 para o motor unificado, preservando testes equivalentes de isolamento, privacidade e precisão.

## Onda 2 · Catálogo e Diagnóstico

**Entrega 9.8.1** · [Base 9.8.0](https://github.com/leonebeavi/phantasmagoria-updates/commit/889c120e075a9daf286d6f63c1407bc9ba74e561) · [Testes](../tools/README.md#regressões-da-981)

- [x] Comparar em dados sintéticos ISBN de 10 e 13 dígitos, títulos traduzidos, homônimos, nomes alternativos, produtos, volumes, editoras, plataformas, edições e perfis. Impedir colisões de ISBN na edição e criação. Indicar coincidências ambíguas no cadastro rápido sem combinar fichas.
- [x] Compartilhar a chave de identidade entre a validação do Sync e o cadastro, com adaptação dos dados locais. Preservar o contrato do transporte. Sinalizar possíveis repetições no Diagnóstico.
- [x] Compartilhar critérios de ordem das datas, ano de consumo, percentual e intervalo de notas. Preservar médias de séries e não impedir correções independentes por causa de pendências anteriores.
- [x] Cobrir 11 grupos de falhas do Diagnóstico, incluindo referências, dados pessoais de consumo, códigos de compra, retratos sem vínculo e durações divergentes. Avisos não corrigem o acervo automaticamente.
- [x] Respeitar adiamentos por campo nos pedidos e no preenchimento automático. Identificar decisões sobre datas pelos valores comparados. Conferir a identidade antes de emitir pedidos.
- [x] Recuperar filtro, seleção, foco e rolagem no Diagnóstico. Os atalhos extras de manutenção desta versão foram retirados na 9.8.4.

**Entrega 9.8.2** · [Base 9.8.1](https://github.com/leonebeavi/phantasmagoria-updates/commit/979d79f35e948da0e986c99e17cb516fe54b56dd) · [Testes](../tools/README.md#regressões-da-982) · [Recuperação local](../README.md#como-proteger-os-identificadores-locais)

- [x] Proteger créditos em casos de homônimos e pseudônimos compartilhados. Exigir evidência antes de associar ou completar uma ficha ambígua, mesmo que ela tenha retrato ou descrição.
- [x] Compartilhar verificações de ISBN, ISSN, “Sem ISBN”, código de produto e quantidade de peças. No envio, verificar erros novos nas edições locais sem bloquear o recebimento de dados antigos ou correções independentes.
- [x] Oferecer ponto opcional, prévia, seleção e desfazer para identificadores locais personalizados. Exigir o ponto anterior à perda, o marcador do mesmo aparelho e fichas intactas. Preservar IDs existentes e o Sync. Permanecem fora do alcance dados perdidos antes do ponto e antigas chaves de datas sem contexto.
- [x] Manter a busca visível com espaço reduzido e ampliar controles de toque. Validar em Chromium com 208 alertas sintéticos em retrato e paisagem. Passaram as 37 suítes sem interface do conjunto de integração.

### Confirmação em aparelho

- [ ] Instalar a versão atual no iPad e verificar busca, rolagem e seleção com o teclado aberto nas duas orientações. Confirmar a leitura da prévia local se houver identificadores elegíveis. O ensaio em Chromium não confirma o comportamento do teclado no iPadOS.

## Onda 3 · Pesquisa de metadados

**Entrega 9.8.3** · [Base 9.8.2](https://github.com/leonebeavi/phantasmagoria-updates/commit/4344b2ccd17deef6853a536de0c557008dea877c) · [Matriz de fontes, custos e instruções](fontes/README.md) · [Testes](../tools/README.md#regressões-da-983)

- [x] Revisar preços, limites, atribuição e adequação por campo. Comparar [Metabooks e alternativas para impressos](fontes/impressos.md). Avaliar [Wikidata, TVmaze, AniList, MusicBrainz, Rebrickable e fontes de colecionáveis](fontes/complementares.md). Manter despesas adicionais em zero.
- [x] Integrar TMDB e IGDB em **Completar Dados**, por solicitação, com acesso temporário, créditos, prévia e seleção de campos vazios. Separar direção, criação e desenvolvimento. Conservar imagens e endereços fora do Sync.
- [x] Conferir filme, série ou minissérie, título original, origem, idioma e estreia brasileira no cinema. Recusar buscas de episódios e temporadas na nova fonte. Para jogos, filtrar edição, plataforma e datas conforme a evidência.
- [x] Reaproveitar respostas públicas elegíveis em memória por até cinco minutos, com limites de tamanho, validade e pausas. Nenhuma solicitação autenticada usa esse mecanismo.
- [x] Conferir o comportamento com respostas sintéticas e navegação por toque em Chromium. A amostra pública está descrita no guia de fontes. Os testes com credenciais simuladas não demonstram a precisão das APIs reais.
- [ ] Medir, por mídia, acertos, lacunas resolvidas e erros em uso. Desde a 9.8.18, o resumo distingue resultados oferecidos, campos aplicados no formulário e erros. Uma aplicação não comprova que o dado está correto ou que foi salvo. Na 9.8.16, o [controle do formulário](../tools/medir-9816-fontes.cjs) cobriu 40 cenários simulados de filmes, séries, minisséries e jogos. As 16 identificações esperadas preencheram as 20 lacunas previstas. Falta medir a precisão no uso real. No computador, a 9.8.12 confirmou três consultas autenticadas, uma por formato (filme, série e jogo). A amostra de controle não demonstra quantos campos foram preenchidos no uso real. Na [amostra pública de 1984](fontes/README.md), BrasilAPI e Open Library coincidiram em ISBN, título, editora, ano e páginas. O Google Books retornou 429 e ficou inconclusivo.
- [ ] Concluir a verificação de acesso, cotas e atribuição e medir temporadas e organizações antes de ampliar as integrações. A 9.8.17 mediu as estreias de 23 temporadas e as datas de oito organizações. A [revisão das fontes](fontes/limites-consultas.md) ainda depende das permissões do AniList e do JustWatch e da identificação e cota do projeto no Google Books. A fila periódica não usa esses serviços.

## Onda 4 · Atualização autônoma

**Entrega 9.8.11 · Anúncios, identidade e classificação** · [Base 9.8.10](https://github.com/leonebeavi/phantasmagoria-updates/commit/caa514e295a84358e606fda4d8074cbc03cb843b)

| Caso | Regra e limite |
| --- | --- |
| Jogo de PC anunciado | A fila usa o ID da Steam já cadastrado e confere tipo de produto, ID, título e indicação de lançamento. Mantém a precisão parcial e propõe a data para revisão. Não busca o jogo por nome em segundo plano. |
| LEGO | Procura código no link oficial de produto ou instruções de montagem, ou em identificação explícita no título. Confere o fabricante. |
| Figures | Exige fabricante e código rotulado no título. Um número solto, ASIN, escala ou SKU de loja não basta. |
| Impresso sem ISBN | Compara título, autoria, editora, volume e dados de edição com as referências locais. Respeita a marca Sem ISBN. |
| Filme sem IMDb | Cruza título, autoria e ano com o índice interno. Exige um único resultado. |

Há uma verificação de colisões por perfil, inclusive em coleções. A fila não transforma identificadores inferidos em preenchimento automático. Eles passam por prévia e revalidação antes da gravação. A confirmação de um identificador pode tornar a ficha elegível para outras consultas no ciclo seguinte.

**Classificação** · A sinopse é analisada localmente ao abrir o seletor. Os temas exigem indícios combinados. As tags usam nomes, aliases, definições e redirecionamentos do catálogo existente. As sugestões mostram a frase de origem. A leitura pode falhar com ironia, negação ou ambiguidades. Toda interpretação fica com a pessoa. O editor respeita os controles separados de herança, ignora produtos e evita usar a sinopse da série para partes individuais. Não cria conceitos nem reclassifica obras em segundo plano.

**Amostras independentes da primeira medição**

| Fonte e referência | Casos | Propostas | Coincidências |
| --- | ---: | ---: | ---: |
| Duração no Wikidata e mostras ou distribuidoras | 12 | 11 | 6 |
| Nascimento no Wikidata e biografias públicas | 10 | 10 | 10 |
| Falecimento no Wikidata e biografias públicas | 10 | 9 | 9 |
| ID local de filmes e páginas públicas da obra | 5 | 5 | 5 |
| Códigos em links oficiais LEGO e catálogo externo | 4 | 4 | 4 |

As cinco divergências de duração podem refletir versões diferentes. Uma obra tinha durações múltiplas. Uma data de falecimento tinha ressalva. A amostra de autoria usa dez pessoas falecidas com identidade conhecida. Os cinco filmes pertencem ao índice. Os links LEGO foram associados corretamente de antemão. A avaliação mede a extração e a concordância nesses exemplos, sem estimar a precisão geral ou justificar alterações silenciosas. Figures foi testado com dados sintéticos. [Dados, referências e execução](../tools/README.md#cobertura-e-compatibilidade--9811).

**Entrega 9.8.10 · Precisão e preenchimento** · [Base 9.8.9](https://github.com/leonebeavi/phantasmagoria-updates/commit/ba9b8e95a8d7a80d21158afac8482d539fa68d9e)

Avaliação de 30/12/2026 com [52 registros públicos](../tools/amostra-9810.json). O [avaliador](../tools/medir-9810-precisao.cjs) usa os normalizadores e as propostas do núcleo. Reproduz os campos de origem sem consultar a rede. Cada linha do arquivo aponta para a referência usada. Nenhum dado de um cofre é necessário.

| Fonte e campo | Sugestões | Confirmadas | Inconclusivas | Elegíveis para Preencher |
| --- | ---: | ---: | ---: | ---: |
| Catálogo por ISBN · Editora | 28 | 28 | 0 | 28 |
| Catálogo por ISBN · Idioma | 28 | 28 | 0 | 28 |
| Catálogo por ISBN · Páginas | 28 | 27 | 1 | 27 |
| Catálogo por ISBN · Lançamento | 14 | 14 | 0 | 0 |
| TVmaze · Idioma | 12 | 10 | 2 | 0 |
| Link da Steam · ID | 12 | 12 | 0 | 6 |
| **Total** | **122** | **119** | **3** | **89** |

A taxa de confirmação foi de 97,5% ao contar os casos inconclusivos no denominador. As 119 sugestões comparáveis coincidiram. As 89 elegíveis também. É uma conferência da própria amostra usada para delimitar as regras. As edições estão concentradas em três títulos, os campos da mesma ficha são relacionados e as referências comerciais podem compartilhar metadados. Esses números não estimam a precisão geral do acervo. A amostra mede o valor sugerido com a obra identificada. Não testa a descoberta de obras só pelo nome.

- **Impressos** · Foram conferidos Gleipnir 1 a 14, Made in Abyss 1 a 13 e Casas Estranhas. A editora Kodansha Comics corresponde a Kodansha no catálogo. O volume 3 de Gleipnir tem 193 páginas na [editora](https://kodansha.us/book/gleipnir/gleipnir-volume-3/) e 192 na [distribuidora](https://www.penguinrandomhouse.com/books/605048/gleipnir-3-by-sun-takeda/paperback/). A paginação fica em revisão. As datas da amostra cobrem somente uma série importada e continuam com prévia individual.
- **Séries** · A faixa de áudio original da distribuidora serviu de referência para dez séries. Em duas obras multilíngues, a fonte de consulta fornece só um dos idiomas. A escolha de idioma para séries continua em revisão.
- **Jogos** · A comparação dos IDs dos links com o PCGamingWiki mede extração. Em seis links também foi possível conferir o título no endereço. A prévia exige um único link de produto compatível e mantém o vínculo sob conferência humana. Um endereço com título coincidente ainda pode ter sido associado à ficha errada.
- **Cadastro** · O preenchimento automático novo só usa os campos impressos liberados de edições verificadas, com autoria e volume compatíveis. Preserva campos preenchidos e mantém páginas para revisão em caso de progresso ou conclusão. A origem local das inclusões fica separada das aplicações manuais.
- **Diagnóstico** · Preencher respeita a seleção e os filtros. Agrupa apenas campos elegíveis, mostra a prévia e permite desfazer o lote. A fila é revalidada na aplicação de metadados. Consultas vencidas, alteradas ou sem validade bloqueiam a escrita. A busca em segundo plano preserva as fichas.

**Entrega 9.8.9 · Diagnóstico e revisão por campo** · [Base 9.8.8](https://github.com/leonebeavi/phantasmagoria-updates/commit/b46df8830e0b2e4776bec819935bbe9159d03e0b)

- [x] Compactar as três linhas de consulta. Manter o estado junto ao título e retirar o botão de ajuda e o painel explicativo da 9.8.8. Preservar áreas de toque em telas móveis.
- [x] Medir, por fonte e campo, quantos itens da fila são elegíveis, quantos têm uma consulta válida e quantos receberam uma sugestão. Uma consulta pode verificar vários campos.
- [x] Guardar no dispositivo a origem dos campos de datas e metadados aplicados pelo Diagnóstico. Contar aplicações e reversões, além das decisões de manter datas e de reabrir a revisão. Ao desfazer o lote, restaurar a procedência anterior. O registro usa identificadores locais e dispensa o conteúdo das fichas e os valores sugeridos.

A medição começa nesta versão. Os totais por campo podem exceder o total de consultas. A aceitação de uma sugestão, por si só, não comprova a precisão da fonte. A aplicação continua dependendo da revisão.

**Entrega 9.8.8 · Metadados e revisão** · [Base 9.8.7](https://github.com/leonebeavi/phantasmagoria-updates/commit/352402ce1ce22e48fe4a47f84352d9a012589ca8) · [Testes](../tools/README.md#metadados-e-retratos--988)

- [x] Preservar a ativação da 9.8.7. Exibir o estado da fila e a divisão de consultas por tipo. A contagem inclui resultados recentes e consultas sem dados seguros. Uma obra pode gerar verificações distintas e uma consulta pode conferir vários episódios.
- [x] Reaproveitar as referências locais de edições, o índice de idiomas e os links oficiais da Steam presentes na ficha. Consultar o [TVmaze](https://www.tvmaze.com/api) por série identificada e o [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access) por identificador público. Na [consulta SPARQL](https://www.mediawiki.org/wiki/Wikidata_Query_Service/User_Manual#SPARQL_endpoint), exigir correspondência única e validar a entidade antes de sugerir dados. Não enviar título, resenha, perfil ou arquivo nas novas rotas.
- [x] Oferecer prévia e seleção por campo, com origem e data. Combinar alterações da mesma ficha em uma transação local. Descartar resultados obsoletos, não usar a busca remota antiga sobre a mesma nota no mesmo lote e preservar revisões e bloqueios manuais.

| Formatos | Campos elegíveis e limites |
| --- | --- |
| Livros, quadrinhos, graphic novels e mangás | Idioma da edição, páginas e editora com ISBN confirmado. Data apenas em referências locais exatas, sem deduzir o lançamento brasileiro pela obra original. |
| Filmes, curtas, documentários, séries, minisséries e anime | Idioma com identificação compatível. Duração de filmes em minutos apenas quando a fonte oferece uma medida única utilizável. |
| Jogos de PC | Publicadora com identificador Steam e correspondência da obra. Para o formato Steam, também se admite recuperar o identificador de um link oficial inequívoco da própria ficha. |

Evidências de metadados com proposta ficam válidas por 30 dias. Consultas sem proposta voltam após sete dias. Alterar informações usadas para a identidade ou a validação do campo invalida o resultado. Somente a seleção e a confirmação gravam dados na ficha. A fila não cria fichas, nem modifica consumo, avaliações ou classificações.

**Correção paralela de retratos** · O relatório gerado em `Sistema/Auditoria/Autoria e imagens.md` pode mencionar o arquivo antigo. Depois de aviso e confirmação, uma referência histórica isolada permite mover o retrato à lixeira local. Imagem incorporada, vínculo de ficha, referência externa ao relatório, alteração concorrente ou falha de leitura preservam o arquivo. A validação foi feita em vault sintético, sem apagar imagens pessoais. A confirmação no aparelho segue em aberto.


**Entrega 9.8.7 · Primeira etapa** · [Base 9.8.6](https://github.com/leonebeavi/phantasmagoria-updates/commit/519b91ff8139c0f6d1eb4198972f56ee90562afb) · [Testes da fila](../tools/README.md#fila-local-de-datas--987)

- [x] Adicionar **Consulta automática de datas** em **Sistema → Diagnóstico**. A opção começa desligada. Ative em um único dispositivo para evitar consultas repetidas. A fila persiste localmente ao pausar e ao reabrir o Obsidian.
- [x] Consultar séries e minisséries com identificador do [TVmaze](https://www.tvmaze.com/api), incluindo datas incompletas ou futuras de temporadas e episódios cadastrados. Consultar datas de pessoas e de estúdios com crédito em jogos quando já houver identificador do [Wikidata](https://www.wikidata.org/wiki/Wikidata:Data_access). Usar apenas os identificadores externos nessas requisições. Respeitar datas bloqueadas e nascimentos marcados como desconhecidos.
- [x] Salvar origem, instante e classificação por campo na evidência local do Diagnóstico. Uma data com identificação compatível pode ser proposta. Uma divergência com valor preenchido exige revisão. Se uma edição alterar a revisão consultada, descartar o resultado. Manter a seleção, a opção de conservar a data e o desfazer das correções do Diagnóstico. O agendador não aplica mudanças a fichas.
- [x] Testar reabertura, respostas tardias, falhas temporárias, limite da fonte, pausa e interface de 320 a 1024 px em Chromium com dados sintéticos.

A fila trabalha com o aplicativo aberto, visível e conectado. Consulta uma ficha por ciclo, com intervalo de pelo menos um minuto entre ciclos regulares. Uma série pode exigir pedidos de temporadas e episódios. Uma busca manual tem prioridade. Falhas temporárias aguardam cinco minutos, depois dez e assim por diante até um dia, respeitando pausas maiores da fonte. Sem uma data segura ou em caso de indisponibilidade permanente, a próxima verificação pode levar sete dias. **Reverificar** mostra propostas novas sem interromper uma seleção em andamento.

**Próximas entregas**

- [x] Estender a fila a outros campos e formatos com identificadores verificáveis.
- [x] Ampliar a cobertura de anúncios, colecionáveis e formatos sem identificadores externos seguros.
- [x] Conferir a primeira amostra por fonte e campo e limitar o preenchimento aos casos verificados.
- [x] Repetir em amostras novas e independentes, incluindo duração e autoria no Wikidata, antes de ampliar as regras.
- [x] Sugerir temas e tags com evidência e herança correta. Reservar a revisão humana para escolhas de interpretação e casos ambíguos.

## Onda 5 · Limpeza e manutenção

- [x] **Remover o coletor VTEX** e opções exclusivas após testar dependências, desvincular o carregamento e garantir a preservação dos registros históricos. Entregar separadamente das mudanças do catálogo.
- [x] Revisar campos, regras antigas e migrações com testes de compatibilidade e reversão. Preservar rotas anteriores de atualização.
- [x] Consolidar documentação, testes e publicação. Manter o guia de entrada curto e os procedimentos específicos em documentos próprios.

**Escopo da manutenção de 9.8.11** · Foram revistos os estados locais da fila, registros de origem e decisão, campos de edição, identificadores antigos e recibos de reversão. Os testes cobrem atualização dos formatos reconhecidos, preservação de dados, conflito, pausa e versões desconhecidas. A atualização continua pelo pacote diferencial. Os cenários de afinidade manual e do protocolo 8.1.5 agora exercitam o motor unificado e o protocolo vigente sem alterar o motor.

**Retirada do coletor VTEX · 30/12/2026** · O agendamento e o executor deixam de carregar o coletor. O seletor não prepara lotes de editoras. Foram retiradas as opções e a linha do relatório específicas da coleta. A publicação recebe o mesmo conjunto vazio de novas observações que já recebia no modo padrão. Preços de capa, referências históricas, regras de raridade e o carregador independente de imagens foram preservados. A comparação de 32 combinações de modo, limite e atualização forçada com a [revisão anterior](https://github.com/leonebeavi/phantasmagoria-updates/commit/9482b67dab07dcc76037b47131d62229c64ce88a) manteve os mesmos lotes de lojas e pendências.

## Frentes independentes

### Curadoria e raridade

- [x] Testar localmente duas contas gratuitas, uma Starter com uma gratuita e uma Starter isolada. Nenhuma mudança de assinatura ou frequência nesta entrega.
- [ ] Priorizar a proteção financeira quando faltar informação de saldo. Hoje há uma estimativa de contingência. Simular a pausa segura antes de mudar o comportamento.
- [ ] Revisar estoque regular, revendedores e correspondência de ASIN, ISBN e edição. Distinguir erro de consulta, falta de oferta e esgotamento confirmado. Reavaliar a espera de 21 dias e a regra de raridade da Amazon BR.
- [ ] Separar itens consultados hoje, ainda válidos, vencidos e adiados por orçamento. Medir saldo, consumo e reposições durante um ciclo antes de avaliar uma assinatura.
- [ ] Manter Amazon BR como prioridade. Para itens físicos sem oferta válida na Amazon, avaliar apenas Mercado Livre, Shopee e Estante Virtual. Para jogos digitais, somente Steam. Fontes de metadados não viram destinos de compra.

**Planos do Apify.** O coletor recebe uma conta principal e uma segunda opcional. O teste [testar-planos-apify.cjs](../tools/testar-planos-apify.cjs) injeta limites fictícios e simula as consultas sem rede. A conta principal usa o segredo `APIFY_TOKEN`. Para dois titulares há ainda `APIFY_TOKEN_PARTNER`. O modo com uma conta utiliza só a principal. A alteração de plano não exige mudança de código para ler o novo limite. O valor lido é o teto de uso configurado no serviço, que pode exceder os créditos incluídos. Conferir limite, renovação, permissões e margem de segurança antes de qualquer troca. Os lotes e intervalos seguem independentes do plano. Toda contratação requer aprovação.

### Afinidade
- [x] 10.1.2 · Usar “Obras Semelhantes” no motivo dos cards e no detalhamento da afinidade. Incluir a ordenação opcional Inteligente em Recomendado e manter Afinidades como padrão.

- [x] 10.1.1 · Ajustar os cortes dos selos e filtros para 4,2, 3,8 e 3,5. Preservar notas e cores. Ampliar Atualizações Recentes no Início de 12 para 24 entradas.

- [x] 10.0.0 · Incorporar continuidade adaptativa por perfil. Separar novas e continuações no diagnóstico e comparar com a previsão anterior e a alternativa fixa de 50%. Tratar todas as datas válidas igualmente e manter a mídia fora da nota.
- [x] 10.1.0 · Descobertas usam a referência mais semelhante por perfil. Jaccard de tags (55%) e temas (30%), autoria em comum (15%). Exigir semelhança ≥ 35% e nota ≥ 3. Empates entre coleções preservam a base. Entre volumes empatados da mesma coleção, usar a média. A referência recebe 50% da previsão. Preservar a continuidade e as notas registradas. O Diagnóstico compara silenciosamente a base, a similaridade bidirecional e a multidimensional em novas previsões pareadas no resumo prospectivo. Testes de captura, empate, nota mínima e isolamento em testar-1000-prospectivo.cjs.
- [ ] Acompanhar erro, acertos e alarmes nos extremos com avaliações futuras por perfil. Verificar os ganhos também por coleção.
- [ ] Avaliar o viés das notas e o ganho de modelos alternativos. Testar fora do painel e preservar o modelo vigente enquanto não houver melhora demonstrada.

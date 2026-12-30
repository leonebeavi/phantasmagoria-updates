# Limites de consulta e rotas de catálogo

## Rotas da 9.9.10

| Serviço | Cadastro e capas | Diagnóstico |
| --- | --- | --- |
| [Google Books](https://developers.google.com/books/docs/v1/using) | Título ou ISBN em impressos, reconciliação por edição, capa frontal | Idioma da edição, editora e páginas com ISBN exato. A data pode corroborar outra fonte. |
| [TMDB](https://developer.themoviedb.org/reference/search-movie) | Filmes, séries, minisséries e pôsteres | Idioma original quando a identidade é segura. A duração segue as regras do Wikidata. |
| [IGDB](https://api-docs.igdb.com/) | Jogos e capas com credencial direta ou Worker pessoal | Identificador Steam em jogos compatíveis. |
| [AniList](https://docs.anilist.co/guide/terms-of-use) | Pesquisa por obra. Preservar a edição do mangá e evitar trocar a arte de um volume identificado pela da série. | Identificador MyAnimeList para anime identificado com segurança. |

As consultas externas exigem conexão. As fichas e capas locais continuam acessíveis offline. O aplicativo pede identificadores de imagens para obter os arquivos dos provedores. Não desenha esses códigos, links ou logotipos sobre a capa. Uma imagem de origem pode já conter elementos editoriais.

Os serviços com chave usam o acesso do aparelho. Sem esse acesso, as outras rotas continuam funcionando. A fila de metadados inicia depois que o Diagnóstico aparece, faz uma consulta por vez e respeita as pausas de cada fonte. Fechar a janela suspende o trabalho. Ao reabrir, o aparelho reutiliza os resultados concluídos ainda válidos. Uma consulta interrompida pode voltar à fila. Sugestões antigas sem a verificação atual exigem revisão. Para o Worker do IGDB, o campo `cover.image_id` permite obter a arte do jogo. A configuração de validação e os segredos são independentes desse campo. Veja [como configurar](CONFIGURAR.md).

## Identificação de Idiomas

Nos impressos, o ISBN identifica a edição. A consulta ao Wikidata pode usar a relação P629 para identificar uma única obra original. P407 da edição e P407 da obra alimentam campos diferentes. No audiovisual, P364 fornece o idioma original. Idiomas múltiplos aparecem juntos na prévia. O Diagnóstico preserva valores preenchidos e deixa dúvidas sem proposta. O país de produção e a nacionalidade do autor não determinam o idioma da edição.

## Calendários de Anime

Para uma temporada com ID MyAnimeList e apenas episódios pendentes, a consulta ao Jikan valida o ID, o título e a compatibilidade da série. Uma resposta de erro sem a lista esperada não conta como conferência válida.

O catálogo de exibições públicas usa o dia civil no Japão. O encaixe exige ID, título, estreia da série e temporada, quantidade e numeração compatíveis. Os registros abaixo ficam disponíveis sem rede. As sugestões só preenchem lacunas e respeitam os bloqueios de episódios.

- Em **Texhnolyze**, a [grade da Fuji TV](https://www.fujitv.co.jp/b_hp/texhno/backnumber/list.html) e o [horário de exibição](https://www.allcinema.net/cinema/241179) permitem identificar 20 datas na edição de 22 episódios. Os episódios 3 e 4 compartilham a exibição do remix. Os episódios 19 e 20 ficam sem data de TV. A [numeração final da transmissão](https://www.nbcuni.co.jp/rondorobe/anime/TEXHNOLYZE/news/news_bc-schedule.html) diverge da edição completa.
- Os 13 episódios de **Kemonozume** seguem o [horário da WOWOW](https://www.allcinema.net/cinema/325579) e o [guia de exibições](https://anilist.org/anime/tv/1255-kemonozume/episodes). A sessão de sábado às 24h30 corresponde a domingo às 00h30 no Japão. O calendário não substitui a estreia geral nem a data da temporada.

## Consultas de Datas

Ao abrir o Diagnóstico, a conferência compartilhada aproveita os resultados em cache. Em seguida, as duas filas de datas procuram o que falta. A atualização manual continua disponível. Fechar a janela suspende o trabalho. Uma requisição já enviada pode terminar, mas o resultado tardio é descartado. A próxima abertura retoma a partir dos resultados salvos.

| Linha | Fontes e critérios |
| --- | --- |
| Data de Autores | O Wikidata fornece nascimento e morte ou fundação e encerramento. Sem identificador, o sistema pode confirmar a identidade por uma obra notável identificada no Wikidata e creditada no acervo ou por vínculos na Wikipédia em inglês e português. |
| Filmes | AdoroCinema, Wikidata e, se necessário, TMDB. Apenas cinema brasileiro, inclusive lançamento limitado. A estreia mundial, a sessão em festival e o lançamento digital não substituem a estreia brasileira nos cinemas. |
| Séries e Animes | TVmaze e, para animes, MyAnimeList via Jikan. O TMDB pode complementar a estreia de séries brasileiras. O AniList pode completar a data da obra em animes identificados. |
| Jogos de PC | A Steam confirma a data. O IGDB pode ajudar a encontrar o aplicativo quando faltam identificadores. |
| Impressos | ISBN da edição, catálogo da editora quando compatível, Google Books e Open Library. |
| Música e Audiolivros | Catálogo da Apple via iTunes. |

Uma data encontrada passa pelo Diagnóstico. O resultado de uma fonte inconclusiva pode ficar em cache e ser reavaliado quando perder a validade.

### Falhas na Consulta de Lançamentos

Cada obra tem até três tentativas por rodada. Um erro temporário persistente adia a retomada automática por pelo menos 15 minutos. Um prazo maior informado pelo serviço é respeitado. Um erro permanente aguarda pelo menos um dia. Uma nova abertura durante o intervalo preserva essa espera. O botão **Retomar** solicita uma nova rodada apenas para as pendências e os limites das fontes continuam valendo.

O aparelho registra o tipo de falha e, quando identificada, a fonte. A lista expande a contagem na linha de lançamentos e consulta os títulos nas próprias fichas. Mensagens brutas de erro, endereços das consultas e credenciais ficam fora do registro. Em caso de falha na busca da Steam, o IGDB pode identificar o jogo e a Steam deve confirmar a data. Quando a busca do AniList falha, o Jikan pode confirmar um anime pelo identificador MyAnimeList já cadastrado e pelo título.

## Histórico das Avaliações de 9.8

As descrições a seguir registram as rotas, medições e pendências nas versões indicadas. Para o comportamento atual, consulte a tabela acima.

Revisão de 30/12/2026 · [Núcleo de referência 9.8.10](https://github.com/leonebeavi/phantasmagoria-updates/blob/caa514e295a84358e606fda4d8074cbc03cb843b/core/main.js)

Esta revisão compara os termos publicados e o código. Não houve consulta ao acervo, teste de credenciais ou ativação de novas buscas. Uma chamada já presente no código ou uma resposta bem-sucedida não comprova permissão para usar o serviço.

## Como as consultas são iniciadas

| Caminho | Alcance observado |
| --- | --- |
| Cadastro e Completar Dados | Uma pesquisa pelo usuário pode consultar várias fontes em paralelo. `metadata121`, `catalog` e `search150` selecionam rotas conforme formato, identificador e disponibilidade de resultados locais. |
| Cadastro de várias obras e Diagnóstico | Uma ação pode disparar buscas sucessivas. O cadastro em lote e a expansão de edições reutilizam `search150` e `enrich634`. Resolver pendências também pode entrar em `search150` ou em uma consulta direta a AniList. O parâmetro `interactive` sozinho não distingue uma busca individual de uma sequência. |
| Datas de Lançamento | `consult550` pode processar várias obras e retomar um trabalho iniciado antes. Havendo ISBN, `lookup550` usa `printDates552`. Essa rota também atende à revisão de impressos no Diagnóstico. |
| Consultas Automáticas | A fila periódica `candidates987` → `lookup987` não inclui AniList, JustWatch nem Google Books como provedores. As buscas de séries por ID do TVmaze nessa fila excluem fichas com ISBN. Essa restrição da fila não desativa as outras entradas acima. |

## AniList

Os [termos da API](https://docs.anilist.co/guide/terms-of-use) vedam o uso como armazenamento ou cópia de segurança, a coleta em massa e o uso por serviços concorrentes não complementares, incluindo listas e acompanhamento de anime e mangá. A restrição também abrange metadados de obras. A gratuidade para uso não comercial não resolve o enquadramento de um diário com acompanhamento.

O [guia de limites](https://docs.anilist.co/guide/rate-limiting) registra 90 requisições por minuto em condições normais e uma restrição temporária de 30 na consulta desta revisão. Uma consulta complexa pode pesar mais de uma unidade. O código espaça requisições ao host por 2,1 segundos. O cliente deve observar os limites efetivos e o prazo de nova tentativa devolvido pelo servidor.

- A rota `catalog('ani31')` faz POST GraphQL em `graphql.anilist.co` por título ou ID do MyAnimeList. Pode entrar em busca de anime, filme ou curta, imagem e resolução de pendências. No Diagnóstico existe uma segunda tentativa pelo título original.
- O seletor também conhece outras fontes, como `anime174`. A falha de um provedor não confirma a inexistência da obra.
- **Pendente** · Confirmar o enquadramento do diário e o uso permitido das respostas. Até lá, manter a fonte fora da fila periódica e revisar os caminhos existentes de lote antes de habilitar mais buscas.

## JustWatch

Os [termos do serviço](https://support.justwatch.com/article/just-watchs-terms-of-use) restringem a extração e reutilização sem permissão expressa. A [API oficial de parceiros](https://apis.justwatch.com/docs/api/) requer contrato e token por requisição, além de regras de atribuição e links para o país correto.

- O código de `films1711('jwBR')` consulta `apis.justwatch.com/graphql` para localizar filmes no Brasil. Essa chamada não usa o fluxo de parceiro documentado em `contentpartner/v2`.
- A rota pode ser selecionada por formato ou pela busca interativa sem formato. Outros candidatos vêm do índice local, AdoroCinema e Wikidata, entre outras fontes. A combinação varia por pesquisa.
- **Pendente** · Confirmar a autorização específica ou substituir a rota por uma integração licenciada antes de ampliar o uso. Não foi auditado contrato de parceiro. Não incluir essa fonte na fila.

## Google Books

O [guia de acesso](https://developers.google.com/books/docs/v1/using) exige identificação do aplicativo por chave de API ou token OAuth para dados públicos. As quatro chamadas abaixo usam GET em `www.googleapis.com/books/v1/volumes`. Não foi identificada chave ou autorização OAuth nessas chamadas nem nos auxiliares de transporte examinados.

| Ponto do núcleo | Consulta e alternativas |
| --- | --- |
| `catalog('isbnGoogle')` | Busca por ISBN no seletor de capas. Exige ISBN correspondente e miniatura. O seletor também consulta BrasilAPI e outras fontes de livros. |
| `metadata121` | Na busca de impressos, usa ISBN ou texto, até 20 resultados. Pode coexistir com Open Library e consultas das demais fontes do formulário. |
| `search150` | Busca por ISBN ou texto, até 15 resultados. Também atende ao cadastro em lote, à expansão de edições e à resolução de pendências. A lista de alternativas depende de formato e identificador. |
| `printDates552` | Busca data pelo ISBN e exige identificador correspondente. Pode encerrar antes com evidência suficiente da editora. Também consulta Open Library conforme os resultados disponíveis. |

**Pendências de integração**

1. Conferir a identificação efetiva e a cota do projeto. Não há limite universal assumido nesta revisão. A resposta 429 já registrada no [levantamento das fontes](README.md) indica limitação naquela tentativa. Ela não identifica a causa nem prova ausência de dados.
2. Verificar apresentação, links e seleção à luz das [diretrizes de marca e resultados](https://developers.google.com/books/branding) e dos [termos da API](https://developers.google.com/books/terms). As diretrizes exigem atribuição e link destacado por resultado e restringem alteração ou reordenação dos resultados. O catálogo reúne candidatos de várias origens. Rever a exibição dos resultados do Google separadamente e o que pode ser armazenado.
3. Antes de ampliar o processamento, validar cada rota com uma edição pública controlada, resposta vazia, erro de identificação e limitação de cota. Preservar as alternativas de consulta e a revisão da edição. Manter credenciais fora do repositório, do Sync e dos registros de erro.

A revisão identifica pendências nas rotas existentes. Nenhum bloqueio novo foi implantado por este documento. Consulte também [impressos](impressos.md) e [fontes complementares](complementares.md).

## Conferência de rotas · 9.8.12

Em 30/12/2026, a revisão do núcleo manteve AniList, JustWatch e Google Books fora da fila automática. O código volta a conferir formato, identificador de série e presença de ISBN no início da consulta agendada. Se os dados de identificação não forem mais elegíveis, a consulta por TVmaze não começa. A fila também verifica cancelamento antes da primeira requisição.

O cliente espaça o início das requisições por host. Os intervalos locais são de 2,1 segundos para AniList e JustWatch e 1 segundo para o host de Google Books. São limites locais de tráfego. Não representam a cota de uma conta. O teste reproduz respostas 429 e 503, datas e segundos em `Retry-After`, chamadas simultâneas e cancelamento.

**Decisão** · A ampliação dessas três integrações continua suspensa. Faltam comprovação de permissão para AniList, autorização da rota de JustWatch e verificação da identificação, cota e apresentação dos resultados de Google Books. O teste no aparelho cobre TMDB e IGDB separadamente.

## Acesso e limites conferidos na 9.8.17

Revisão de 30/12/2026. Os intervalos abaixo são locais. Outros dispositivos e aplicativos na mesma rede podem consumir a mesma cota. A medição reproduz fatos públicos em memória, sem testar credenciais, consumir franquias privadas ou ampliar o uso em segundo plano.

| Fonte | Condição publicada | Comportamento conferido no núcleo |
| --- | --- | --- |
| [TVmaze](https://www.tvmaze.com/api#rate-limiting) | Ao menos 20 chamadas a cada 10 segundos por IP. Atribuição e compartilhamento pela [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). | O cliente espaça os inícios em 550 ms. As sugestões preservam a referência à série. O recorte de teste identifica a origem e a licença. |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) | Dados estruturados sob CC0. Os [limites da Wikimedia](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits) variam com a identificação do cliente. | A rota de entidades envia Api-User-Agent com versão e endereço do projeto. O intervalo de 1 segundo é local. |
| [TMDB](https://developer.themoviedb.org/docs/rate-limiting) | O limite pode mudar. Os [créditos](https://developer.themoviedb.org/docs/faq) incluem a marca e o aviso do serviço. | Consulta manual. Intervalo mínimo local de 200 ms. A área de créditos fica recolhida nas configurações da fonte. |
| [IGDB](https://api-docs.igdb.com/#rate-limits) | Até quatro pedidos por segundo e oito abertos ao mesmo tempo. Uso não comercial sujeito aos termos da Twitch. | Consulta manual com uma requisição por vez e intervalo local de 350 ms. |

As restrições de AniList, JustWatch e Google Books descritas acima continuam em aberto. Os três controles autenticados no computador comprovam o acesso ao TMDB e IGDB naquele dispositivo e naquele momento.

## Amostra de temporadas e organizações

A [amostra original](../../tools/amostra-9812-cobertura.json) e o [recorte de 30/12/2026](../../tools/amostra-9817-datas.json) avaliam propostas com identidades conhecidas. O ensaio de temporadas usa apenas as estreias informadas diretamente pelo TVmaze. O de episódios omite a data de estreia da temporada para testar que o programa não a deduz do piloto.

| Campo | Exatas | Parciais | Divergências |
| --- | ---: | ---: | ---: |
| Primeiro episódio da segunda temporada em sete séries | 7 | 0 | 0 |
| Estreia de temporada em quatro séries | 22 | 0 | 1 |
| Fundação de organizações, P571 | 5 | 2 | 1 |
| Encerramento de organizações, P576 | 2 | 0 | 0 |
| **Total de 40 campos** | **36** | **2** | **2** |

O cliente processa respostas reconstruídas com os campos indicados no recorte. A simulação representa o tipo de organização por desenvolvedora de jogos e usa prioridade normal para os valores selecionados. Não mede a descoberta da identidade, a disponibilidade das APIs ou a taxa de acerto no acervo.

- **Friends, terceira temporada** · O [TVmaze](https://api.tvmaze.com/shows/431/seasons) indica 16/09/1996. A [referência do primeiro episódio](https://www.rottentomatoes.com/tv/friends/s03/e01) indica 19/09/1996. A divergência fica registrada mesmo quando episódios e temporada concordam dentro de uma única fonte.
- **Nintendo** · O [perfil corporativo](https://www.nintendo.co.jp/corporate/en/outline/index.html) confirma setembro de 1889 e distingue a constituição em novembro de 1947. O [Wikidata](https://www.wikidata.org/wiki/Q8093) associa o segundo ano a outro nome. O qualificador [P5168](https://www.wikidata.org/wiki/Property:P5168) delimita esse evento. O dia da fundação segue sem confirmação independente nesta amostra.
- **CD Projekt RED e Rocksteady Studios** · A primeira referência confirma só o ano. O registro da segunda informa a constituição legal, que pode divergir da fundação. As sugestões de organizações continuam sujeitas à revisão.

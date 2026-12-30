# Fontes de pesquisa do Phantasmagoria

**9.9.3** · [Configuração atual](CONFIGURAR.md) · [Rotas e limites](limites-consultas.md)

O Google Books usa uma chave restrita à Books API. O AniList atende consultas individuais. O TMDB cobre a busca de cinema e pôsteres. O levantamento abaixo documenta versões anteriores.

**Onda 3 · 9.8.6 · 30/12/2026** · [Roadmap](../ROADMAP.md) · [Impressos](impressos.md) · [Outras mídias e autoria](complementares.md)

**Recomendação atual · manter o custo adicional em R$ 0.** Antes de comprar dados, precisamos saber quantas lacunas uma fonte resolve na edição certa, sem trocar a versão, a pessoa ou a data de lançamento. Nenhuma assinatura foi contratada. A versão 9.8.3 não envia consultas de metadados ao Apify.

## O que usar em cada caso

| Necessidade | Primeira escolha | Custo e decisão |
| --- | --- | --- |
| Livros, quadrinhos e mangás | Consultar o ISBN exato na BrasilAPI e na Open Library. Usar a busca por título como pista. | Sem nova contratação. Ver [cobertura, limites e direitos](impressos.md). |
| Filmes, séries e minisséries | Usar as buscas atuais. Se faltarem direção, criação ou data, conferir no TMDB. | TMDB gratuito para uso não comercial com atribuição e marca. Exige cadastro e token. |
| Jogos | Continuar com Steam e Wikidata. Consultar IGDB se faltarem dados da desenvolvedora ou do lançamento da versão correta. | IGDB gratuito para uso não comercial nos termos da Twitch. Exige aplicação e credenciais. |
| Autoria e organizações | Conferir a identidade e separar direção, criação, desenvolvimento e publicação. | Manter Wikidata. Casos ambíguos ficam para revisão. |
| Anime, músicas, LEGO e figuras | Avaliar cada catálogo conforme a mídia, os direitos de uso e a quantidade de pendências. | Ver [fontes complementares](complementares.md). Nenhum serviço adicional habilitado. |

Os dados de uma obra e a oferta de uma loja têm finalidades diferentes. Este conjunto de fontes nunca cria uma oferta, muda o preço, escolhe um vendedor ou substitui a Curadoria.

## Como usar o acesso opcional

Siga o [passo a passo para configurar o TMDB e o IGDB](CONFIGURAR.md) no computador.

1. Em **Sistema → APIs**, use **Configurar** para salvar o acesso de cada fonte no cofre de segredos do Obsidian. Faça isso uma vez por aparelho e vault. Use apenas plugins de confiança, pois eles também podem ler esse cofre.
2. Na ficha, abra **Completar Dados** e toque em **TMDB** em Filme, Série ou Minissérie, ou **IGDB** em Jogo. A busca habitual continua disponível ao lado desses botões.
3. Confira o título que será enviado. No IGDB automático, ele também passa pelo serviço pessoal criado por você.
4. Toque em **Consultar**, confira a obra e marque os campos desejados. Eles aparecem desmarcados. A seleção só preenche campos vazios no formulário. Confira e salve a ficha como de costume.
5. Em **Sistema → APIs → Alterar**, você pode substituir ou remover o acesso de uma fonte. A remoção é local. Para revogar a credencial na origem, use o serviço correspondente.

Se o serviço ficar indisponível, o acesso vencer ou faltar evidência, a busca pode ficar sem resultado. Nenhum plano pago é acionado como alternativa. As novas fontes não participam das filas automáticas.

### Filmes e séries

Use o [token de leitura do TMDB](https://developer.themoviedb.org/docs/authentication-application) sem o prefixo Bearer. O painel busca a marca aprovada, mantém uma cópia local e a exibe nos [créditos obrigatórios](https://developer.themoviedb.org/docs/faq). Se a primeira obtenção falhar, tente de novo com conexão à internet. O painel só consulta com a marca disponível.

O painel consulta [filmes](https://developer.themoviedb.org/reference/search-movie) ou [séries](https://developer.themoviedb.org/reference/search-tv) em português do Brasil. Confere título, formato, ID, título original, idioma original e país de origem. Exibe o idioma como contexto. Não presume que ele seja o idioma da cópia. Para filmes, usa direção e a primeira [estreia em cinema no Brasil](https://developer.themoviedb.org/reference/movie-release-dates) entre lançamentos limitados e gerais. Festivais, locação, streaming e datas de outros países não preenchem essa data. Para séries, considera criação e só oferece a data de estreia para origem exclusivamente brasileira. Consultas de temporada e episódio ficam fora dessa busca.

Uma consulta envolve a busca e, no máximo, três verificações individuais de candidatos. Em excesso de homônimos, refine o título. O [limite do TMDB](https://developer.themoviedb.org/docs/rate-limiting) é variável. A aplicação limita a concorrência e respeita a pausa solicitada pelo serviço.

### Jogos

A [documentação do IGDB](https://api-docs.igdb.com/) explica como registrar uma aplicação na Twitch. O modo direto usa o **Client ID** e um **token de aplicativo** até a expiração ou revogação. O modo automático delega a [emissão de novos tokens](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#client-credentials-grant-flow) a um Worker que você administra. O segredo da Twitch fica fora do Obsidian. O Worker e o armazenamento KV têm cotas gratuitas próprias. Consulte os limites no [guia de configuração](CONFIGURAR.md).

Uma consulta manual ao IGDB usa um pedido com até vinte candidatos. O limite oficial é de quatro pedidos por segundo. O plugin processa uma solicitação por vez. Exige o jogo principal e compara nome, plataforma, data, autoria e identificação da Steam quando disponíveis. Desconsidera expansões e versões derivadas na dúvida. Mantém somente a precisão de data comprovada e separa desenvolvimento de suporte e adaptação. Essa consulta não grava um novo identificador de loja.

## Comparação de custos

| Alternativa | Preço ou franquia pública | Quando valeria reavaliar |
| --- | --- | --- |
| [Metabooks](https://metabooks.com/servicos/a-metabooks-explore-planos-e-pre%C3%A7os) | A partir de R$ 300 por mês para livrarias e outros serviços. Inclusão da API de leitura e proposta para uso pessoal sem confirmação. | Se oferecerem consulta pessoal acessível e uma amostra comprovar ganho em edições brasileiras ausentes nas fontes gratuitas. |
| [OMDb](https://www.omdbapi.com/apikey.aspx) | Chave gratuita com limite de 1.000 consultas por dia. | Se houver falhas recorrentes de identificação por IMDb. Primeiro testar a franquia gratuita e os termos de reutilização. |
| [RAWG](https://rawg.io/apidocs) | Uso pessoal gratuito de até 20 mil pedidos por mês, com links obrigatórios nas páginas que usam os dados. Business a US$ 149 por mês. | Reavaliar o gratuito somente se as lacunas de jogos justificarem outra integração. O plano empresarial excede o orçamento. |
| [Apify](https://apify.com/pricing) | Free com US$ 5 de uso por mês por conta. Starter a US$ 19 por mês com US$ 19 em uso e possibilidade de excedentes. | Avaliar exclusivamente se faltarem consultas comerciais úteis e o custo por item justificar. O Starter não libera TMDB, IGDB ou Metabooks. |

Os valores são referências públicas, sem conversão de moeda ou impostos. Para uma ferramenta nova, preferir o gratuito. Um preço inferior a US$ 15 por mês justifica análise, sem contratação automática. O Starter é uma exceção a avaliar separadamente. Nenhuma mudança na frequência, contas, saldo ou nas quatro lojas.

## Evidência e próximos testes

### Conferência de 30/12/2026

A amostra usou referências públicas, sem fichas do acervo. Cada linha representa um caso de controle. Ela permite verificar quais campos chegaram e onde houve falha. Uma amostra deste tamanho não estima a cobertura geral.

| Referência | Resultado observado |
| --- | --- |
| [1984, Companhia das Letras](https://www.companhiadasletras.com.br/9788535914849-1984---traducao-de-alexandre-hubner-e-heloisa-jahn-3104/p) | [BrasilAPI](https://brasilapi.com.br/api/isbn/v1/9788535914849) e [Open Library](https://openlibrary.org/isbn/9788535914849.json) coincidiram no ISBN 9788535914849, título, editora, ano de 2009 e 416 páginas. A primeira indicou edição física e a segunda, idioma português. O dia exato consta da editora. |
| Google Books, mesmo ISBN | A rota pública de volumes por ISBN retornou HTTP 429. Registrar o limite como falha temporária. A resposta não permite inferir que a edição esteja ausente. As quatro chamadas de busca de volumes existentes não fornecem a identificação de projeto prevista no [guia da API](https://developers.google.com/books/docs/v1/using). Mantê-las fora da fila. |
| [Under the Dome](https://api.tvmaze.com/shows/1) | A ficha indica idioma inglês. A consulta de [temporadas](https://api.tvmaze.com/shows/1/seasons) devolveu três, todas com data de estreia e 13 episódios previstos. A quantidade prevista não comprova exibição ou consumo. |
| [Nintendo](https://www.wikidata.org/wiki/Q8093) | A entidade contém mais de uma declaração de fundação. Conferir o tipo de entidade, a prioridade e a compatibilidade das datas antes de gerar uma proposta. A presença de uma data sozinha não comprova qual organização ou período ela representa. |

Na fila 9.8.7, somente identificadores preexistentes do TVmaze e do Wikidata disparam consultas. Os dados do [TVmaze](https://www.tvmaze.com/api) têm atribuição e licença CC BY-SA. A prévia mantém o link da fonte. A [Open Library](https://openlibrary.org/developers/api) e a [BrasilAPI](https://brasilapi.com.br/) ficam restritas à conferência pontual neste escopo.

As [condições do AniList](https://docs.anilist.co/guide/terms-of-use) restringem serviços de acompanhamento concorrentes e a coleta em massa. Não incluir o AniList na fila. A [API parceira do JustWatch](https://apis.justwatch.com/docs/api/) requer contrato e token. Para eventual consulta de disponibilidade por país, avaliar a [rota do TMDB por temporada](https://developer.themoviedb.org/reference/tv-season-watch-providers) com crédito ao JustWatch. Uma resposta sem o Brasil não comprova indisponibilidade. As rotas manuais existentes não foram alteradas nesta etapa.

Os [testes sintéticos](../../tools/README.md#regressões-da-983) verificam as decisões do plugin, incluindo rejeições, mensagens tardias e privacidade. Na 9.8.12, três consultas autenticadas funcionaram no computador (filme e série no TMDB, jogo no IGDB). A [medição de datas públicas](limites-consultas.md#amostra-de-temporadas-e-organizações) usa identidades conhecidas. Ainda faltam a validação no iPad e uma amostra representativa por mídia para estimar o acerto no acervo.

Para comparar com uma ferramenta paga, manter uma amostra fixa de casos já conferidos por mídia, com homônimos, reedições, plataformas e lançamentos regionais. Registrar só totais, sem conteúdo privado. Separar erro de rede, ausência de resultado e identificação errada.

| Medida | Como interpretar |
| --- | --- |
| Cobertura útil | Fração dos casos elegíveis com pelo menos um campo novo correto. |
| Precisão | Campos sugeridos corretos divididos pelos campos sugeridos e conferidos. |
| Ganho adicional | Fichas em que a opção paga corrigiu uma lacuna que todas as opções gratuitas deixaram. |
| Custo por ficha adicional | Custo mensal total dividido pelas fichas adicionais corretas no mesmo mês. Se o ganho for zero, continuar sem assinatura. |

Por exemplo, se o custo efetivo fosse R$ 300 por mês e resolvesse apenas dez fichas adicionais, cada uma sairia por R$ 30. Com cem fichas adicionais, seriam R$ 3 por ficha. É uma simulação, sem promessa de cobertura ou orçamento confirmado da API.

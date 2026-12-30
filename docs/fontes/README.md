# Fontes de pesquisa do Phantasmagoria

**Onda 3 · 9.8.5 · 30/12/2026** · [Roadmap](../ROADMAP.md) · [Impressos](impressos.md) · [Outras mídias e autoria](complementares.md)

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

1. Abra a ficha e toque em **Completar Dados**. As buscas habituais continuam disponíveis se você ignorar o botão adicional.
2. Toque em **TMDB** em Filme, Série ou Minissérie, ou **IGDB** em Jogo. O botão ao lado da lupa abre a janela da fonte. Revise o título no campo de busca. Ele é o texto enviado ao serviço escolhido.
3. Informe o acesso somente na janela do plugin. Não cole credenciais em notas, conversas, arquivos do repositório ou pedidos de suporte. Para revisar várias fichas, marque **Lembrar por 30 min neste aparelho**. O prazo começa quando uma consulta encontra candidatos. O padrão descarta o acesso ao fechar a janela.
4. Toque em **Consultar**, confira a obra e marque os campos desejados. Eles aparecem desmarcados. A seleção só preenche campos vazios no formulário. Confira e salve a ficha como de costume.
5. Use **Limpar acesso** para encerrar antes do prazo. O reuso é por fonte e por vault, em memória. Ao descarregar o plugin, a sessão temporária é encerrada.

Se o serviço ficar indisponível, o acesso vencer ou faltar evidência, a busca pode ficar sem resultado. Nenhum plano pago é acionado como alternativa. As novas fontes não participam das filas automáticas.

### Filmes e séries

Use o [token de leitura do TMDB](https://developer.themoviedb.org/docs/authentication-application) sem o prefixo Bearer. A [página oficial de atribuição](https://developer.themoviedb.org/docs/faq) orienta como obter a marca aprovada. Selecione no aparelho o PNG oficial, sem alterações, de até 1 MB. O arquivo é exibido nos créditos locais. O plugin não o envia nem o inclui no Sync. Sem a marca, a consulta opcional fica indisponível.

O painel consulta [filmes](https://developer.themoviedb.org/reference/search-movie) ou [séries](https://developer.themoviedb.org/reference/search-tv) em português do Brasil. Confere título, formato, ID, título original, idioma original e país de origem. Exibe o idioma como contexto. Não presume que ele seja o idioma da cópia. Para filmes, usa direção e a primeira [estreia em cinema no Brasil](https://developer.themoviedb.org/reference/movie-release-dates) entre lançamentos limitados e gerais. Festivais, locação, streaming e datas de outros países não preenchem essa data. Para séries, considera criação e só oferece a data de estreia para origem exclusivamente brasileira. Consultas de temporada e episódio ficam fora dessa busca.

Uma consulta envolve a busca e, no máximo, três verificações individuais de candidatos. Em excesso de homônimos, refine o título. O [limite do TMDB](https://developer.themoviedb.org/docs/rate-limiting) é variável. A aplicação limita a concorrência e respeita a pausa solicitada pelo serviço.

### Jogos

A [documentação do IGDB](https://api-docs.igdb.com/) explica como registrar uma aplicação na Twitch. O painel recebe **Client ID** e **token de aplicativo** válidos. A geração do token acontece fora do vault, conforme o [fluxo oficial da Twitch](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#client-credentials-grant-flow). O segredo da aplicação nunca deve ser fornecido ao painel. Sem esses dados, basta continuar usando a busca comum.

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

Uma amostra pública pequena permitiu conferir os campos retornados, sem usar o acervo. A leitura de [uma edição da Open Library](https://openlibrary.org/isbn/9780140328721.json) trouxe ISBN, título, idioma, editora, páginas e data de publicação. Dois exemplos do TVmaze, [por ID](https://api.tvmaze.com/shows/1) e [por nome](https://api.tvmaze.com/singlesearch/shows?q=girls), tinham título, idioma, estreia e referência ao IMDb. Não foi possível observar as duas respostas para o ISBN brasileiro pelo canal de pesquisa disponível. Isso deixa a cobertura brasileira em aberto.

Os [testes sintéticos](../../tools/README.md#regressões-da-983) verificam as decisões do plugin, incluindo rejeições, mensagens tardias e privacidade. Ainda faltam chamadas autenticadas ao TMDB e IGDB, validação no iPad e uma amostra representativa por mídia. Não há taxa conhecida de acerto no acervo.

Para comparar com uma ferramenta paga, manter uma amostra fixa de casos já conferidos por mídia, com homônimos, reedições, plataformas e lançamentos regionais. Registrar só totais, sem conteúdo privado. Separar erro de rede, ausência de resultado e identificação errada.

| Medida | Como interpretar |
| --- | --- |
| Cobertura útil | Fração dos casos elegíveis com pelo menos um campo novo correto. |
| Precisão | Campos sugeridos corretos divididos pelos campos sugeridos e conferidos. |
| Ganho adicional | Fichas em que a opção paga corrigiu uma lacuna que todas as opções gratuitas deixaram. |
| Custo por ficha adicional | Custo mensal total dividido pelas fichas adicionais corretas no mesmo mês. Se o ganho for zero, continuar sem assinatura. |

Por exemplo, se o custo efetivo fosse R$ 300 por mês e resolvesse apenas dez fichas adicionais, cada uma sairia por R$ 30. Com cem fichas adicionais, seriam R$ 3 por ficha. É uma simulação, sem promessa de cobertura ou orçamento confirmado da API.

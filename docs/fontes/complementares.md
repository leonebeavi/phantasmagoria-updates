# Fontes complementares do Catálogo

Revisão de 30/12/2026 · [Plano de evolução](../ROADMAP.md) · [Código avaliado em 4344b2c](https://github.com/leonebeavi/phantasmagoria-updates/blob/4344b2ccd17deef6853a536de0c557008dea877c/src/09-catalog-lookup.js)

**Decisão recomendada** · Manter as consultas pontuais já úteis, sem contratar serviços. Antes de aumentar a frequência, verificar permissões, limites e a identificação do aplicativo. As conclusões abaixo são de revisão documental e do código, sem chamadas autenticadas nem medição de cobertura no acervo.

## Autoria e identificação

- **Wikidata** — Manter para pessoas e organizações. O catálogo já diferencia pessoas de estúdios e consulta nomes, identificadores e declarações. Os [dados estruturados são CC0](https://www.wikidata.org/wiki/Wikidata:Data_access) e a consulta pública dispensa assinatura. Verificar homônimos e fontes por campo. [P27](https://www.wikidata.org/wiki/Property:P27) indica cidadania, que pode ser múltipla e diferir do país de nascimento. Não deduzir a sede de uma empresa com essa propriedade.
- **Wikipédia e Commons** — Manter como apoio para localizar artigos, fontes e retratos. Não importar automaticamente parágrafos ou atribuir uma imagem pela simples coincidência do nome. A maior parte do [texto tem licença CC BY-SA](https://foundation.wikimedia.org/wiki/Legal:Developer_app_guidelines). Cada [arquivo do Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) tem condições próprias. Preservar autoria e licença localmente.

As APIs públicas da Wikimedia têm [limites por minuto](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits). A tabela prevê 10 consultas sem identificação e 200 para agentes automatizados identificados conforme a [política de identificação](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy/en). O código prevê um segundo entre pedidos ao Wikidata. Estender a identificação à Wikipédia, conferir os cabeçalhos efetivamente enviados pelo dispositivo e respeitar o tempo de espera informado pelo servidor.

## Séries, anime e audiovisual

| Serviço | Utilidade e condições | Recomendação |
|---|---|---|
| [AniList](https://anilist.gitbook.io/anilist-apiv2-docs/docs/guide/terms-of-use) | A busca atual consulta anime por título ou ID do MyAnimeList. Uso não comercial gratuito, com restrições a coleta em massa, armazenamento e serviços concorrentes de acompanhamento. | Confirmar o enquadramento antes de ampliar para mangá ou executar em lote. O [limite](https://anilist.gitbook.io/anilist-apiv2-docs/docs/guide/rate-limiting) normal de 90 por minuto tem aviso de redução temporária para 30. Manter pelo menos 2,1 segundos entre consultas e respeitar a resposta do servidor. |
| [Jikan](https://jikan.moe/) | Serviço gratuito e não oficial do MyAnimeList. O módulo consulta séries de anime, pessoas e fotos. A [documentação](https://docs.api.jikan.moe/) não permitiu confirmar a cota nesta revisão. | Manter como apoio. O intervalo local de 550 milissegundos não garante que a cota por minuto será respeitada. Evitar varrer retratos em lote. |
| [TVmaze](https://www.tvmaze.com/api) | API pública gratuita com atribuição e compartilhamento pela mesma licença, CC BY-SA. Prevê pelo menos 20 chamadas a cada 10 segundos por IP. | Manter para séries, pessoas e equipes. O intervalo atual de 550 milissegundos atende a esse ritmo em uma instância isolada. |
| [JustWatch](https://apis.justwatch.com/docs/api/) | A integração oficial prevê contrato e token. O catálogo usa outra rota, via GraphQL. Preço e cota dessa rota não confirmados. | Evitar ampliar a dependência ou usá-la como única prova de estreia. |

## Música

**MusicBrainz** ainda não está integrado. Vale testar quando houver demanda por álbuns e edições. A [API não comercial é gratuita](https://musicbrainz.org/doc/MusicBrainz_API/FAQ). [Identificar a aplicação e limitar a uma requisição por segundo](https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting). Os [dados centrais são CC0](https://musicbrainz.org/doc/About/Data_License), com licença distinta para dados suplementares. Escolher a edição pelo identificador da publicação antes de procurar a [capa frontal](https://musicbrainz.org/doc/Cover_Art_Archive/API). Acesso à capa não concede direitos de republicação.

O catálogo já pesquisa áudio no iTunes e Deezer. A documentação arquivada da Apple indica [cerca de 20 chamadas por minuto](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/Searching.html) e restringe o [uso promocional de imagens e prévias](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html). Não ampliar a importação de arte. Preços e condições atuais de acesso do [Deezer](https://developers.deezer.com/terms) não foram confirmados.

## Colecionáveis

O [cadastro de produtos](../../src/01-catalog-editions.js) já distingue LEGO e Figures pelo código. A versão examinada não tem um coletor especializado para esses itens.

- **LEGO** — Avaliar [Rebrickable](https://rebrickable.com/api/v3/docs/) para conferir conjunto, variante e peças. Exige chave e pode limitar chamadas. Preço de acesso e cota não confirmados. O serviço não fornece preços de conjuntos ou peças. Preservar o sufixo da variante e pedir revisão se mais de uma edição corresponder ao número.
- **Figures** — Testar primeiro o [GTIN no Wikidata](https://www.wikidata.org/wiki/Property:P3962) quando a embalagem fornecer esse identificador. Um código interno de fabricante pode ser diferente. Conferir fabricante, linha, tamanho e variante. Se faltar evidência, deixar a identificação pendente.

Essas fontes servem ao cadastro. Não criam ofertas, alteram raridade ou adicionam lojas. Para itens físicos, manter Amazon Brasil, Mercado Livre, Shopee e Estante Virtual. Guardar imagens e referências apenas no dispositivo.

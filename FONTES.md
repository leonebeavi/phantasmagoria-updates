# Auditoria de fontes · 5.5.2

Revisão de 26/12/2026 sobre a 5.5.1. Escopo do núcleo Phantasmagoria, incluindo os quatro pontos de entrada de requestUrl. Plugins externos, páginas que o usuário abre no navegador e disponibilidade em cada rede não foram certificados. Verificar Links chama o plugin separado de referências.

## Resultados e prioridades

| Prioridade | Evidência na 5.5.1 | Resolução na 5.5.2 |
|---|---|---|
| Alta | source130 usava quatro algarismos do número de edição como ano. parse140 podia aceitar ISBN da imagem diferente do SKU na Sextante. | publication552 usa campos de publicação coerentes. O catálogo descarta esses identificadores em conflito e divergências entre EAN e ISBN em VTEX. Não altera fichas antigas. |
| Alta | lookup550 interrompia a busca com erro do Google Books e parava no primeiro ano parcial. | printDates552 consulta a editora compatível, Google Books e Open Library. A BrasilAPI permanece disponível para outros metadados. Exige edição compatível. Uma data completa encerra a busca. Divergências entre as respostas obtidas impedem a proposta. |
| Alta | catalog e films1711 faziam POST sem o limite de espera das outras buscas. Uma falha do AniList podia parecer busca vazia. | request552 cobre GET e POST, trata falhas HTTP e espera de até 15 segundos por solicitação de metadados. Erros GraphQL são propagados ao chamador. |
| Média | fields550 incluía anúncio antigo mesmo com dia completo já passado. consult550 parava todas as mídias após três falhas consecutivas. | A fila considera publicação por campo. Na 5.6.0, a fila avança sem espera fixa. Uma falha temporária volta ao fim da fila sem bloquear a mídia. Sem prazo informado, falhas comuns aguardam de 1 a 5 segundos e HTTP 429 aguarda 60 segundos. O transporte ainda respeita Retry-After. |
| Média | Faltava coordenação entre buscas concorrentes. | Pedidos simultâneos com a mesma URL, método, corpo, cabeçalhos e limite compartilham o transporte. JSON é lido separadamente. Pausas por domínio para HTTP 429 e 503 com Retry-After. Intervalos mínimos para Open Library, TVMaze, Apple, AniList e Jikan. |
| Média | Uma atualização parcial podia apresentar apenas a contagem de novos itens. | refresh140 identifica consulta parcial e conserva o catálogo local e o mecanismo de recuperação. |

## Cobertura por fluxo

| Fluxo | Fontes e limites |
|---|---|
| Autores, estúdios e retratos | Wikidata para identidade e datas. Na 5.5.9, Data de Autores e Datas de Lançamento dispensam janela ativa. As consultas aguardam a conexão e respeitam o prazo de Retry-After. Na 5.6.0, as consultas ao Wikidata compartilham um limite local de uma requisição por segundo, sem pausa adicional entre lotes. Nascimento e falecimento usam P569/P570. Fundação e encerramento usam P571/P576. Wikipedia, Wikimedia Commons, Open Library, TVMaze e Jikan auxiliam em perfis ou imagens. Retratos não confirmam identidade. Datas finais completas verificadas permanecem fora da fila. |
| Cadastro, Registro Rápido, correções e busca de capas | search150, catalog, coverPlan, lookupBR e dados locais. Pesquisa por título oferece candidatos. ISBN, volume, editora, formato, autoria e identificadores específicos ajudam a separar edições. Uma busca de capa tem critérios próprios e pode oferecer uma imagem de outra edição. |
| Livros e quadrinhos | Google Books, Open Library, BrasilAPI, Apple Books, MangaDex e índice brasileiro. ISBN exato para a consulta de datas. Consulta direta por ISBN de DarkSide, Companhia das Letras, Antofágica, Rocco, Draco e Faro quando a editora é identificável. Sem ISBN, uma busca por título continua disponível no cadastro. ISSN não identifica um volume individual. |
| Catálogo brasileiro | brHosts define 18 destinos de pesquisa. feeds140 atualiza nove deles em lote, além de catalogo.json. DarkSide, Pipoca & Nanquim, Rocco, Antofágica, Record, HarperCollins Brasil, Aleph, Sextante e Veneta. Há limites de páginas. Fonte de descoberta, sem garantia de acervo integral. |
| Cinema | IMDb, Cinemeta, Wikidata, JustWatch, AdoroCinema, Wikipedia, Apple e índice local na descoberta. Desde a 5.5.4 o Diagnóstico compara estreias brasileiras de cinema. AdoroCinema exige título, direção, página de filme e data de cinema explícita. Como alternativa, Wikidata exige título, ID IMDb ou direção e uma única data completa P577 com local P291 igual a Brasil (Q155), encaminhada à revisão manual. Desde a 5.5.5, o cadastro usa as datas brasileiras encontradas na própria pesquisa, com correspondência por título e identidade ou direção. Se as fontes regionais compatíveis divergem, o campo fica em aberto. Uma data internacional genérica é insuficiente. Sessões especiais, festivais e streaming podem ter outros calendários. |
| Séries e animes | TVMaze, Cinemeta, Wikidata, Apple, AniList e Jikan conforme a tarefa. A consulta de datas compara somente temporadas e episódios existentes. O caminho Jikan exige identificador MAL e temporada única. Títulos traduzidos ou numeração divergente podem reduzir a cobertura. |
| Jogos e links de compra | Steam e Wikidata, com Wikipedia para imagens. Datas Steam restritas a PC ou jogo sem plataforma com ID Steam. Não transportar a estreia para consoles. Jogos de tabuleiro usam pesquisa de imagem separada. |
| Música, audiolivros, vídeos e podcasts | Apple, Deezer e LibriVox conforme a mídia. Datas de álbuns, EPs, músicas e audiolivros consultam a loja brasileira da Apple. Sem ID exato, proposta manual apenas com título e crédito compatíveis e resultado único. Nenhuma data de episódio de podcast é usada como estreia do podcast. |
| Importação e imagens | stageImage260, preferred261 e pumpCovers22 verificam downloads e imagens, com fila e limites próprios. A validação de um arquivo ou URL não demonstra que a capa retrata a edição correta. |
| Atualizações e recuperação | GitHub por canal bruto e API. release153 compara versões. prepare141 confere hashes e destinos permitidos. Mantidos cópia de segurança e retorno à versão anterior. |

## Verificação e limites

A suíte usa dados sintéticos. Inclui pausa e retomada, conflito de ISBN, precisão de datas, recuperação entre fontes, deduplicação, respostas 429, espera máxima, identidade de áudio e continuidade entre mídias. A verificação de instalação simula falha e restauração. As sondagens públicas de TVMaze, Open Library e Wikidata retornaram JSON em amostras. A disponibilidade dos demais serviços não foi confirmada de ponta a ponta em dispositivos reais.

Permanecem riscos de alterações nos sites comerciais, bloqueios regionais, metadados incompletos, edições indistinguíveis e datas adiadas que já ultrapassaram a previsão registrada. A ausência de proposta não prova que a informação está correta. A coleta não representa consenso entre todas as fontes. Nenhuma rotina deve inventar datas de lançamento.

Referências técnicas consultadas em [Open Library](https://openlibrary.org/developers/api), [TVMaze](https://www.tvmaze.com/api) e [Apple](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/Searching.html).

## Datas de impressos · 5.6.3

O Diagnóstico usa ISBN normalizado, título, volume quando identificado e editora. Divergências de idioma ou paginação conhecida invalidam a sugestão. Para uma data histórica já presente, aceite somente precisão adicional no mesmo período. Uma mudança de previsão exige a editora compatível e identificação da edição. Catálogos bibliográficos não podem deslocar essa previsão.

Sem data cadastrada, a pesquisa online de lançamentos aceita a editora ou a mesma data de edição em dois catálogos distintos. A busca de capas por título não importa a primeira publicação da obra. O ano bibliográfico isolado da BrasilAPI foi retirado desta consulta. Reimpressões podem compartilhar ISBN. Na dúvida, a data permanece inalterada.

## Recuperação local · 5.6.4

O Diagnóstico procura registros anteriores de Google Books, BrasilAPI e Open Library com o ISBN da obra. Reconstrói a chave usada na época com a data anterior e exige correspondência única. A restauração depende desses registros locais. Uma consulta externa não reconstrói a data que estava na ficha.

## Datas de Lançamento · 5.6.5

Impressos e cinema aceitam um retorno válido sem correspondência, inclusive HTTP 404 ou 410, como busca sem data segura quando outro serviço falha e nenhuma data atende aos critérios. Essa categoria faz parte do total consultado. A ficha permanece intacta.

Sem resposta conclusiva, HTTP 408, 425, 429, falhas de rede e erros 5xx continuam na fila com retomada automática e respeito ao prazo da fonte. Outros erros de cliente 4xx e erros de interpretação de JSON deixam o item indisponível nesta rodada. Retomar inclui esses itens sem repetir resultados ainda válidos.

# Fontes para livros, quadrinhos e mangás

**Parecer técnico · 30/12/2026 · Onda 3**

Base de análise [9.8.2 · 4344b2c](https://github.com/leonebeavi/phantasmagoria-updates/blob/4344b2ccd17deef6853a536de0c557008dea877c/src/09-catalog-lookup.js)

## Decisão recomendada

Manter a pesquisa por edição sem contratar uma nova assinatura. Dar preferência ao ISBN exato, confirmar a edição brasileira e recorrer ao catálogo da editora quando os resultados divergirem. A consulta de metadados deve permanecer separada da coleta de preços. Nenhuma dessas fontes acrescenta uma loja à lista de compras.

Esta análise compara documentação pública e código. Não foram feitas consultas com itens do acervo, medições de cobertura, contratações ou alterações de credenciais.

## Custo e uso adequado

| Fonte | Custo identificado | Melhor aplicação | Restrição relevante |
|---|---|---|---|
| BrasilAPI | Acesso público sem tarifa anunciada | Buscar um ISBN informado pelo usuário | O projeto pede volume compatível com uma consulta humana |
| Open Library | API pública sem cobrança anunciada | Conferir a edição, identificar outras edições e localizar capa | Limites de frequência e restrições a consultas em massa |
| Google Books | Sem tabela de preço por consulta nas páginas examinadas | Localizar candidatos por ISBN, título ou autoria | Identificação do projeto, cota, atribuição e retenção |
| Câmara Brasileira do Livro (CBL) | Pesquisa pública sem tarifa anunciada | Desempatar dúvidas sobre um ISBN brasileiro | Sem confirmação de uma API aberta de consulta em lote |
| Metabooks Brasil | Planos para livrarias e outros serviços a partir de **R$ 300/mês** | Avaliar dados de editoras brasileiras, lançamentos e pré-vendas | Exige contrato. Preço específico da API e acesso pessoal pendentes |

Uma tarifa não publicada permanece incerta. Os valores da Metabooks para autores independentes remuneram outro serviço e não permitem estimar o custo de consulta ao catálogo.

## O que a versão analisada já confere

O módulo de busca normaliza o ISBN, valida o dígito verificador e converte ISBN-10 válido em ISBN-13. O fluxo por código confere o identificador devolvido pela BrasilAPI, os identificadores da edição da Open Library e os do volume no Google Books. Há também pesquisas por texto. O filtro de impressos compara volume, título e editora quando há informações suficientes.

O ISBN válido só comprova a consistência do número. Um box, um exemplar avulso, uma edição digital e uma reimpressão podem exigir decisões diferentes. Uma busca por título pode reunir volumes distintos. No caso de mangás e quadrinhos, conferir número, editora, idioma e apresentação física antes de aplicar páginas, data ou capa.

## Requisitos por fonte

### BrasilAPI e CBL

Usar a [consulta ISBN da BrasilAPI](https://brasilapi.com.br/docs) pontualmente. As [orientações de uso](https://github.com/BrasilAPI/BrasilAPI/blob/main/README.md) desaconselham varredura automatizada. Evitar percorrer o acervo em segundo plano ou repetir a mesma busca para capa e metadados. Não foi identificada uma licença geral para redistribuição de imagens.

Na [pesquisa da CBL](https://www.cblservicos.org.br/isbn/pesquisa/), distinguir a atribuição do ISBN da data em que a edição foi lançada. Para essa segunda data, procurar a edição no catálogo da editora. Preservar a precisão original quando só houver mês ou ano.

### Open Library

A [política de uso](https://openlibrary.org/developers/api) permite uma requisição por segundo sem identificação e três por segundo para aplicações identificadas com nome e contato no cabeçalho. Manter o intervalo atual de 1.050 ms para o domínio principal. A política recomenda cache e orienta evitar centenas de buscas individuais.

Na [busca por título](https://openlibrary.org/dev/docs/api/search), confirmar o ISBN na [edição específica](https://openlibrary.org/dev/docs/api/books) antes de aproveitar os dados. Na [API de capas](https://openlibrary.org/dev/docs/api/covers), consultas por ISBN e outros identificadores fora de CoverID e OLID têm limite próprio de 100 por IP a cada cinco minutos. Evitar varredura de capas. A [política de licenciamento](https://openlibrary.org/developers/licensing) ressalva direitos preexistentes sobre contribuições.

### Google Books

A [documentação de acesso](https://developers.google.com/books/docs/v1/using) exige chave do projeto para consulta pública sem OAuth. As chamadas por ISBN examinadas montam URLs sem chave explícita. Antes de ampliar o uso, verificar a identificação efetiva, a cota do projeto e o comportamento quando não houver acesso. Não gravar credenciais no repositório nem no Sync.

Os [termos gerais](https://developers.google.com/terms) restringem cópias permanentes, formação de bases a partir do conteúdo retornado e armazenamento além da validade indicada nos cabeçalhos, salvo permissão do titular ou da legislação aplicável. Aplicar também os [termos do serviço](https://developers.google.com/books/terms) e as [regras de atribuição e links](https://developers.google.com/books/branding). Usar a busca como pista e confirmar os dados em fonte adequada antes de persistir uma ficha.

### Metabooks Brasil

A empresa apresenta uma [API para outros serviços](https://metabooks.com/outrosservicos), publica [planos por público](https://metabooks.com/servicos/a-metabooks-explore-planos-e-pre%C3%A7os) e explica a [contratação](https://metabooks.com/faq). Antes de qualquer adesão, confirmar elegibilidade de projeto pessoal, preço de leitura, cotas, direito de conservar metadados, licença das capas e o que acontece após o cancelamento. Adiar a integração paga até demonstrar ganho de cobertura sobre as alternativas disponíveis.

## Critérios de aceitação

1. Uma busca por ISBN rejeita outra edição, mesmo com título idêntico. A forma de 10 dígitos e sua equivalente de 13 identificam a mesma edição.
2. Ausência de resultado, falha de rede e cota esgotada geram estados distintos. Nenhum deles apaga um dado existente ou marca a edição como sem ISBN.
3. Divergências entre volumes, formatos ou editoras preservam os campos já confirmados e seguem para revisão. Capas e endereços de imagens ficam fora do GitHub.
4. Antes de ampliar a automação, testar com amostra pública separada por mídia. Medir acertos de edição, preenchimento por campo, erros e consultas por resultado útil.

# Phantasmagoria · Referência de campos e protocolo phantasmagoria/1
<a name="phantasmagoria-835--referência-de-campos-e-protocolo-phantasmagoria1"></a>

## Edições da mesma obra · 7.0

Operação independente de columns/rows. Exemplo com referências fictícias que devem ser substituídas pelas do índice privado atual.

```json
{"schema":"phantasmagoria/2","op":"editions","id":"vinculo-001","owner":"me","refs":["w0000000000000001","w0000000000000002"],"representative":0}
```

- Use um id único por operação e owner me ou partner. Para repetir uma operação, preserve o conteúdo e a ordem dos campos. O painel rejeita a reutilização do id com outros dados.
- Combine de 2 a 100 edições do mesmo perfil e formato (Livro, Mangá, Quadrinho, Graphic novel ou Webtoon). Para ampliar um grupo, indique primeiro um membro existente. Não una dois grupos. Resolva históricos concorrentes no Diagnóstico.
- refs contém referências individuais. add aceita authors e works no formato de /1, com owner em cada obra, dados editoriais próprios e sem volume, coleção, favorito, nota ou consumo. Confira o [exemplo fictício](examples/edicoes-7.json).
- Índices começam em zero, primeiro refs, depois add.works. representative fixa uma edição pelo índice. null restaura a escolha automática. rating aceita 0.5 a 5 em intervalos de 0.5. Use overwriteRatings:true somente com autorização expressa.
- readings recebe até 100 leituras, cada uma com id único, editions (índices), status (completed, in_progress, paused ou abandoned) e dados de consumo de /1 (started, finished, consumedYear, consumedMonth, progress, records). A primeira edição fornece a paginação. Use [] para edição desconhecida. Exemplo de uma leitura compartilhada por duas edições disponíveis no período, `{"id":"leitura-1","editions":[0,1],"status":"completed","consumedYear":2022}`. Não replique a leitura por exemplar.
- Para separar, envie somente `{"schema":"phantasmagoria/2","op":"editions","id":"separar-001","owner":"me","refs":["w0000000000000002"],"unlink":true}`. Confira a distribuição das sessões na prévia. Para escolher outro destino, use a ficha.
- O índice privado /index/2 mantém as colunas antigas. Quando há vínculos válidos, identities700 informa perfil, identidade, edição principal, capa fixada, edições com referências e posições e eventos por leitura. Nunca publique esse índice.

**Impressos** — Use em `release` somente a data da edição cadastrada. Verifique ISBN, editora, volume, idioma e, se disponível, paginação. Preserve o período já cadastrado ao aumentar a precisão. Nunca use a primeira publicação da obra ou outra edição para preencher lacunas. Sem confirmação, omita a data em cadastros e preserve a existente em correções.

## Links de Compra

Em obras com acervo, `asin` (texto de 10 letras ou dígitos) e `shopLinks639` (lista de URLs HTTPS públicas diretas) são opcionais em works/add, personal/edit e fixes/fix. Confira produto, edição e variante. Nunca converta productCode em ASIN. Cadastro e edição acrescentam links sem apagar os anteriores. Para substituir, use Corrigir Fichas com ID autorizado, `replace:true` e lista final completa. 

Desde a 5.7.1, use esses campos apenas em obras com Tenho e Wishlist, inclusive jogos, impressos, LEGO e Figures. Omita ambos se não houver comprovação. Não são requisitos do Diagnóstico. A checagem local confere o formato dos dados e não verifica anúncios pela internet.

- Use o ASIN exato da edição comercializada no Brasil. As letras são normalizadas para maiúsculas. Se enviar ASIN e links diretos da Amazon BR juntos, um deles deve corresponder ao ASIN. Uma nova ficha com um único ASIN inequívoco nos links da Amazon BR pode preenchê-lo automaticamente.
- Envie uma lista não vazia de páginas de produto, uma URL por elemento. Evite encurtadores. Omita buscas, redirecionamentos, endereços internos, tokens e dados de sessão. O painel reconhece URLs da Amazon Brasil com /dp/, /gp/product/ e /gp/aw/d/, remove rastreamento conhecido e elimina repetições. Preserve parâmetros de edição, variante e oferta relevantes. Outras lojas podem coexistir.
- Em works/add e personal/edit use apenas dados confirmados e complementares. No segundo caso, identifique uma obra por operação ou linha. ASIN e links são valores a gravar. Identifique a ficha por referência ou título e edição. Não altere notas ou consumo para registrar lojas.
- Em fixes/fix, use o ID de Corrigir Fichas e apenas os campos solicitados. A substituição autorizada de shopLinks639 troca a lista inteira. Inclua todos os links que devem permanecer. Corrigir apenas asin preserva os links cadastrados, inclusive a prioridade do anúncio direto. Confira a prévia e use Desfazer Última Importação quando necessário.
- No índice privado, leia as colunas pelo nome. As colunas finais asin e shopLinks639 aceitam nulo na ausência de dados. Não reimporte o índice.

Os exemplos são fictícios e servem para validar a estrutura. Os identificadores e URLs ilustrativos não comprovam anúncios. Nunca os copie para fichas reais.

### LEGO em /1 com duas lojas

```json
{"schema":"phantasmagoria/1","authors":[{"id":"fab","title":"Fábrica Modelo","organization":true,"source":"https://example.org/empresa","country":"Brasil","portraitUnavailable":true,"summary":"Empresa fictícia que produz miniaturas e modelos de exposição."}],"collections":[{"id":"linha","title":"Jardim Modelo","format":"LEGO","owner":"me","authors":["fab"],"source":"https://example.org/linha","summary":"Coleção fictícia de modelos de plantas em peças de encaixe."}],"works":[{"title":"Flor Modelo","format":"LEGO","authors":["fab"],"collection":"linha","volume":1,"productCode":"00123","total":608,"owner":"me","stock":"owned","release":"2025","coverQuality":"limited","source":"https://example.org/flor","summary":"Modelo fictício de uma flor branca em vaso de exposição.","asin":"B0TEST0001","shopLinks639":["https://www.amazon.com.br/dp/B0TEST0001","https://shop.example.org/flor?variant=01"]}]}
```

### Figures em /2 com extração do ASIN

```json
{"schema":"phantasmagoria/2","op":"add","authors":[{"id":"fab","title":"Fábrica Modelo","organization":true,"source":"https://example.org/empresa","country":"Brasil","portraitUnavailable":true,"summary":"Empresa fictícia que produz miniaturas e modelos de exposição."}],"defaults":{"format":"Figures","owner":"me","authors":["fab"],"stock":"wishlist","release":"2025","coverQuality":"limited"},"columns":["title","productCode","summary","source","shopLinks639"],"rows":[["Lua Modelo","00-A/3","Miniatura fictícia de uma lua crescente sobre uma base.","https://example.org/lua",["https://www.amazon.com.br/dp/B0TEST0002"]],["Sol Modelo","00-B/4","Miniatura fictícia de um sol com raios em relevo.","https://example.org/sol",["https://www.amazon.com.br/dp/B0TEST0003"]]]}
```

### Livro existente em /2 com edição identificada

```json
{"schema":"phantasmagoria/2","op":"edit","owner":"me","format":"Livro","columns":["title","publisher","language","asin","shopLinks639"],"rows":[["Livro Modelo","Editora Modelo","pt","B0TEST0004",["https://shop.example.org/livro?edicao=2"]]]}
```

## LEGO e Figures

Em Outros use `format` = `LEGO` ou `Figures`, um fabricante em `authors` com `organization:true` e `stock` = `owned` ou `wishlist`. Envie `productCode` como texto oficial, preservando zeros e sinais. LEGO exige código do set e `total` inteiro positivo em peças. Figures aceita código do fabricante quando disponível e dispensa `total`. Omita ISBN, ISSN, idioma, temas e consumo, inclusive datas fictícias. Nota e favorito são opcionais. 

Estas regras valem em /1 e /2 desde a 5.7.0 e têm precedência sobre instruções gerais de consumo. Use o fabricante como empresa vinculada pelo ID. Não repita a empresa em `publisher`. Informe o lançamento do produto específico. Se desconhecido, use `releaseStatus` conforme a situação comprovada. Prefira a imagem integral do produto. Os exemplos abaixo são fictícios, com endereços ilustrativos. Substitua-os por fontes HTTPS específicas, forneça as imagens disponíveis e confirme a posse antes de importar.

### Cadastro individual com coleção em /1

```json
{"schema":"phantasmagoria/1","authors":[{"id":"fab","title":"Fábrica Modelo","organization":true,"source":"https://example.org/empresa","country":"Brasil","portraitUnavailable":true,"summary":"Empresa fictícia que produz miniaturas e modelos de exposição."}],"collections":[{"id":"linha","title":"Jardim Modelo","format":"LEGO","owner":"me","authors":["fab"],"source":"https://example.org/linha","summary":"Coleção fictícia de modelos de plantas em peças de encaixe."}],"works":[{"title":"Flor Modelo","format":"LEGO","authors":["fab"],"collection":"linha","volume":1,"productCode":"00123","total":608,"owner":"me","stock":"owned","release":"2025","coverQuality":"limited","source":"https://example.org/flor","summary":"Modelo fictício de uma flor branca em vaso de exposição."}]}
```

### Lote em /2

```json
{"schema":"phantasmagoria/2","op":"add","authors":[{"id":"fab","title":"Fábrica Modelo","organization":true,"source":"https://example.org/empresa","country":"Brasil","portraitUnavailable":true,"summary":"Empresa fictícia que produz miniaturas e modelos de exposição."}],"defaults":{"format":"Figures","owner":"me","authors":["fab"],"stock":"wishlist","release":"2025","coverQuality":"limited"},"columns":["title","productCode","summary","source"],"rows":[["Lua Modelo","00-A/3","Miniatura fictícia de uma lua crescente sobre uma base.","https://example.org/lua"],["Sol Modelo","00-B/4","Miniatura fictícia de um sol com raios em relevo.","https://example.org/sol"]]}
```

### Identificação e manutenção

- O código é texto de até 96 caracteres. LEGO aceita dígitos e sufixo numérico com hífen. Figures admite letras, números, espaços internos e sinais como ponto, hífen, barra e sublinhado. Sem código oficial, omita o campo em Figures. Não use SKU da loja. O total de LEGO fica entre 1 e 1000000 peças.
- No mesmo perfil, confira formato, fabricante e código. Sem código compare título e fabricante. No índice privado leia `productCode` e `total` pelo nome da coluna. Mantenha os perfis separados.
- Em `edit` use preferencialmente a referência atual ou título exato com `productCode` quando disponível. Em `personal` identifique o mesmo produto em `target`. Altere apenas estoque, nota ou favorito conforme o pedido. Para reunir produtos existentes, use `group` com as linhas na ordem desejada. Em cadastro, use `collections`, `collection` e `volume` normalmente.
- Para corrigir código ou peças, use Corrigir Fichas e devolva em `set` apenas os campos solicitados, por exemplo `{"productCode":"00123","total":771}` para LEGO. Preserve o ID, informe a fonte e só use `replace:true` para substituição autorizada. O painel confere o formato da ficha na prévia.
- Não envie progresso, situação de consumo, foco, sessões, duração ou extensão em Figures. A aquisição e a avaliação não criam consumo.

## Cinema · estreia no Brasil

Em Filme, Curta e Documentário, inclusive filmes de anime, use em `release` a estreia comercial nos cinemas brasileiros. Para obra lançada diretamente em streaming, use a primeira disponibilidade oficial no Brasil. Confirme título original e direção. Priorize a distribuidora brasileira ou a plataforma oficial. Na falta delas, confira uma ficha específica do AdoroCinema ou uma data explicitamente atribuída ao Brasil no Wikidata. Em cadastro e correção de lançamento, `source` deve comprovar a data brasileira informada.

- O ano original ajuda a distinguir homônimos. Não use a estreia estrangeira, festival, pré-estreia, relançamento ou chegada posterior ao streaming como substituto. Uma estreia no exterior em dezembro e no Brasil em janeiro usa o ano de janeiro.
- Em `add` e `works`, envie apenas a precisão brasileira confirmada (AAAA, AAAA-MM ou AAAA-MM-DD). Sem data segura, omita `release` e use `releaseStatus` somente com anúncio brasileiro ou lançamento comprovado. Se faltar evidência para o cadastro, informe a pendência.
- Em `fix` e `fixes`, só corrija `release` quando solicitado e comprovado. Sem confirmação, preserve a ficha e informe a pendência. Em `edit` e `personal`, use a referência ou o valor já cadastrado para identificar a obra. Preserve o consumo e o histórico. Datas fictícias são exclusivas do consumo.

## Sinopses e títulos alternativos

Sinopses devem ser breves, originais, em português brasileiro e sem spoilers. Quando houver títulos alternativos confirmados a informar, coloque-os exclusivamente no fim do resumo, usando `Também conhecido como: ` seguido dos títulos, separados por ponto e vírgula quando houver mais de um. Não repita o título principal, não invente traduções e preserve a grafia oficial. A indicação não altera o título da ficha ou os campos de identificação.

## Mídias · 4.3.0

Os formatos existentes continuam válidos, inclusive `Série`, `Minissérie`, `Filme`, `Curta` e `Documentário`. A nova aba Séries é calculada automaticamente pelo formato e os critérios já existentes de classificação de Anime são preservados. Não há novo campo obrigatório nem alteração na estrutura `phantasmagoria/1`.

## Data de Cadastro · 3.6.0

A data de cadastro é interna (`addedAt360`), atribuída localmente a fichas novas. Não é campo de importação nem correção; reimportações preservam a data original. `release` continua sendo a data de lançamento, e datas de consumo continuam nos respectivos registros.

## Composição das coleções · 3.5.0

- `collectionMode` é um campo opcional somente em `collections`: `"serial"` para obras que formam uma sequência ou `"independent"` para obras independentes reunidas por edição, autoria, selo ou outro agrupamento.
- Não confunda com `themeMode`: uma série pode ter temas individuais e ainda ser uma sequência; uma coleção independente pode compartilhar temas. Os dois campos têm funções diferentes.
- Omita `collectionMode` para usar a classificação automática ou conservar uma escolha explícita já registrada. Uma reimportação normal não substitui a escolha explícita existente. A edição manual permite voltar ao automático. Correções por ID podem incluir `collectionMode` quando solicitado; para substituir um valor existente, use um pedido de correção com `replace:true`.
- Exemplo de fragmento de coleção editorial: `{"collectionMode":"independent","themeMode":"individual"}`. O título de cada obra permanece independente de sua posição na coleção.
- Em sequências, a afinidade considera uma amostra agregada; em coleções independentes, considera cada obra. As prioridades de Comprar/Continuar aplicam-se apenas a sequências. O modo não modifica campos pessoais, avaliações, progresso ou registros de consumo. Os pesos de afinidade são configurados localmente nas Preferências e não fazem parte do protocolo de importação.

## Episódios e títulos · 3.4.5

A exclusão manual de episódios preserva o histórico e impede que a busca online restaure o trecho reorganizado. Importações explícitas continuam disponíveis; não envie propriedades internas de exclusão. O campo `title` deve conter o título real da edição, incluindo o número do volume apenas se fizer parte do título pretendido. A posição `volume` não acrescenta texto ao título apresentado no card.

## Temporadas excluídas manualmente · 3.4.4

A busca automática não recria temporadas excluídas no editor. Uma importação explícita de uma temporada por seu número pode restaurá-la, preservando as outras temporadas e o histórico. O esquema permanece `phantasmagoria/1`; não envie propriedades internas de exclusão.

## Novidades da versão 3.4.0

Os corações de autoria são calculados automaticamente pelas avaliações das obras e coleções, sem alteração do protocolo `phantasmagoria/1`. Não atribua corações nem favoritos de autoria durante importações: os favoritos explícitos continuam sendo escolhas pessoais no vault. As avaliações de obras permanecem inalteradas e só devem ser informadas quando fornecidas pela pessoa usuária.

## Novidades da versão 3.3.0 (histórico)

### ISBN e ISSN

- `isbn`: ISBN-10 ou ISBN-13 válido em texto; o sistema normaliza ISBN-10 para ISBN-13. Nunca use códigos EAN de periódicos (prefixo 977) nem ISMN como ISBN.
- `issn`: opcional para edições impressas, em texto com oito caracteres e dígito verificador válido (por exemplo, `1679-8929`). O último caractere pode ser X. Diferentes volumes podem compartilhar o mesmo ISSN. ISSN não identifica individualmente a edição ou o volume e não é usado para detectar duplicidades.
- `isbnUnavailable`: booleano opcional. Use `true` somente quando a ausência ou indisponibilidade do ISBN da edição estiver confirmada. Não inclua `isbn` junto de `isbnUnavailable: true`. Se ainda houver investigação, omita ambos: o Diagnóstico continuará apontando a ausência nas mídias que exigem ISBN. Não invente códigos; ausência de ISSN não gera pendência.
- Exemplo de metadados de uma edição periódica (fragmento de uma obra, não um pacote completo): `{"issn":"1679-8929","isbnUnavailable":true}`.
- Em correções, use `issn` ou `isbnUnavailable` conforme o pedido. Quando `fields` solicitar `isbn`, a resposta pode substituí-lo por `isbnUnavailable:true` e incluir `issn` confirmado, mantendo todos os demais campos da solicitação. Para substituir um ISBN já registrado ou remover a marcação com um ISBN confirmado, gere uma correção direcionada com `replace:true`. Não apague códigos existentes silenciosamente.

### Temas de coleções

- `themeMode` é opcional em cada item de `collections`: `"shared"` (compartilhados) ou `"individual"` (individuais). Omita o campo para preservar uma escolha explícita existente ou utilizar a classificação automática.
- O automático identifica narrativas serializadas em mangás/quadrinhos por títulos de volumes da mesma série. Antologias, coletâneas e obras independentes são individuais, assim como sagas de outras mídias por padrão. Casos ambíguos podem ser configurados manualmente.
- Com `shared`, defina os quatro ou menos temas manuais em `collections[].themes`. As obras vinculadas recebem esses temas efetivamente; é desnecessário repetir `themes` nos volumes. Em novas coleções sem temas definidos, uma classificação idêntica e unânime fornecida pelos componentes pode ser usada; não se unem listas divergentes. Temas existentes da coleção prevalecem em reimportações normais.
- Desde a 5.0.1, sincronizar temas compartilhados substitui os temas manuais de cada volume pelos da coleção. Curto e Longo continuam automáticos por obra. Ao desvincular ou voltar ao modo individual, a ficha conserva a última classificação gravada.
- Para fichas antigas, use Diagnóstico → Resolver Seleção. A prévia inclui diferenças e lacunas em coleções compartilhadas explícitas ou automáticas. Confira os temas antes de confirmar. Desfazer restaura as fichas originais do lote.
- Desde a versão 3.5, somente coleções com composição de sequência são agregadas como uma amostra de afinidade, evitando multiplicação de evidência pela quantidade de volumes. Obras independentes contribuem individualmente.

## Phantasmagoria 4.4 — duração audiovisual inteligente

O esquema permanece **phantasmagoria/1**. Pacotes anteriores funcionam; durationMinutes e durationEstimated continuam aceitos como total manual de obras episódicas e duração de obras não episódicas. O total manual não substitui um cálculo integral por episódios.

Campos opcionais para Série, Minissérie e Anime:
- episodeDurationMinutes: inteiro positivo em minutos, padrão da obra.
- episodeDurationEstimated: booleano opcional, verdadeiro para duração típica/aproximada.
- episodePublication: ongoing (em lançamento), ended (encerrada no escopo desta ficha), unknown (extensão final desconhecida). Omita para decisão automática com base nas temporadas e datas.
- durationUnknown: booleano opcional para duração legitimamente desconhecida, também permitido nos demais formatos temporais.
- Em cada objeto de seasons, episodeDurationMinutes e episodeDurationEstimated são o padrão daquela temporada.
- Em cada objeto de episodes, durationMinutes e durationEstimated são a duração individual.

Exemplo de metadados dentro de uma obra (fragmento, não um pacote completo):

    {"episodeDurationMinutes":24,"episodeDurationEstimated":true,"episodePublication":"ongoing","seasons":[{"number":1,"total":12,"episodeDurationMinutes":23,"episodeDurationEstimated":true,"episodes":[{"number":1,"durationMinutes":47,"durationEstimated":false}]}]}

A precedência é episódio > temporada > obra. A duração prevista corresponde aos episódios cadastrados/anunciados, não ao número hipotético de episódios ainda não anunciados; o total integral requer escopo encerrado. A disponibilidade é derivada das datas/status e do consumo, sem imputar lançamentos de episódios sem informação. Valores aproximados propagam a indicação de estimativa; somas incompletas são parciais.

Nas correções via fixes[].set, os campos de duração só são preenchidos quando solicitados e compatíveis com o formato. Use seasons com números explícitos, incluindo apenas os episódios pertinentes. O preenchimento normal não substitui valores existentes; alterações direcionadas devem usar o identificador de substituição fornecido pela interface e replace: true. Não altere histórico, status de consumo, avaliações ou datas pessoais. Não envie mapas internos, duração calculada nem metatemas Curto/Longo. Não divida um total anterior para criar durações confirmadas.

O [validador local](#validação) usa a mesma implementação do importador. A prévia no plugin confere campos, identidade e conflitos.

## Novidades da versão 3.0.0 (histórico)

O esquema continua sendo `phantasmagoria/1`. Pacotes anteriores continuam válidos. Campos opcionais novos:

- `themes`: lista de 1 a 4 nomes exatos para cada obra ou coleção, respeitando a herança em modo compartilhado. Ação, Aventura, Ciência, Comédia, Cotidiano, Distopia, Drama, Erótico, Existencial, Fantasia, Gótico, Grotesco, Histórico, Mistério, Mitologia, Romance, Sci-Fi, Suspense, Terror. Não incluir Curto ou Longo: o sistema calcula a duração.
- `durationMinutes`: inteiro positivo, duração total da obra em minutos (incluindo todas as temporadas cadastradas, ou estimativa de campanha principal em jogos). Não usar em obras paginadas; usar `total` (páginas).
- `durationEstimated`: booleano opcional com `durationMinutes`; true se aproximada.
- Correções com IDs podem incluir `themes`, `durationMinutes`, `durationEstimated` quando requeridos. O preenchimento não substitui temas manuais já definidos.
- Na ficha, temas são guardados como tags nativas `tema/<nome-normalizado>`. Preserve tags não temáticas. A ordem visual é alfabética, com Curto/Longo por último.

A separação de Mangás e Quadrinhos e a nova paleta de Anime são apenas de apresentação. O formato de uma obra continua sendo `Mangá`, `Quadrinho`, `Anime` etc., conforme a especificação abaixo. Não é necessário migrar pacotes anteriores.

O Registro Rápido lê um documento JSON por vez. As operações são independentes: cadastro, correções de metadados, correções pessoais, reorganização por IDs, exclusão e substituição integral. Entregue um único arquivo JSON ou um bloco JSON copiável. Mantenha explicações e ressalvas fora dos dados.

## Taxonomia definitiva de temas (obrigatória na classificação)

Esta é a referência normativa para cadastros e classificações pelo [GitHub Sync](GITHUB-SYNC.md#curadoria-de-temas-e-tags), novos pacotes `phantasmagoria/1`, preenchimento inteligente, revisão e correção de temas. Aplique os critérios à obra efetivamente cadastrada, não apenas ao título, à autoria, à editora, ao público ou à classificação de uma loja. As categorias são transversais a todas as mídias.

| Tema (valor exato de `themes`) | Critério de inclusão e limites |
|---|---|
| Ação | Combates, perseguições, confrontos físicos ou set pieces de ação estruturam a experiência. Uma cena violenta isolada não basta. |
| Aventura | Jornada, exploração, descoberta de territórios ou expedição constituem o eixo narrativo. Não é sinônimo de Ação ou Fantasia. |
| Ciência | Obra voltada ao estudo, à análise, à explicação ou ao aprendizado de um assunto: ciências naturais e humanas, medicina, psicologia, história analítica, política, filosofia, teoria da arte, ensaios, manuais e tratados. O termo tem sentido amplo neste catálogo. Não atribuir automaticamente a narrativas com cientistas, médicos, tecnologia, biografias ou apenas fatos reais. |
| Comédia | Humor, sátira, absurdo cômico ou comicidade são um objetivo central. Alívio cômico ocasional não basta. |
| Cotidiano | Vida ordinária, rotina, convivência, experiências domésticas, escolares ou profissionais constituem a matéria principal. Não equivale a simplesmente acontecer no mundo real. |
| Distopia | Organização social opressiva, sistema de controle, desigualdade institucionalizada ou sociedade estruturalmente desumanizante definem o conflito. Apocalipse, ruínas, escassez e sobrevivência por si só não são Distopia. |
| Drama | Conflitos emocionais, familiares, interpessoais ou decisões humanas de grande peso constituem o núcleo narrativo. Não aplicar a toda obra séria ou triste. |
| Erótico | Desejo, sexualidade, erotismo, relações de poder pelo desejo ou arte erótica são centrais ou estruturalmente relevantes. Nudez, violência sexual ou romance, sozinhos, não bastam. |
| Existencial | Identidade, alienação, autonomia, morte, liberdade, propósito, subjetividade, condição humana e questões filosófico-psicológicas são explorados substancialmente. Não é sinônimo de personagem angustiado, Terror ou Suspense psicológico. Para um ensaio de estudo, Ciência pode coexistir com Existencial quando essa é a questão examinada. |
| Fantasia | Magia, poderes não científicos, criaturas fantásticas, mundos imaginários ou leis sobrenaturais definem o mundo ou a narrativa. Não é uma etiqueta automática para todo Terror sobrenatural; prefira o eixo dominante. |
| Gótico | Estética ou tradição gótica reconhecível: decadência, ruína, passado assombrando o presente, ambiente macabro, maldições, morbidez, romantismo sombrio ou arquitetura opressiva. Escuridão, vampiros e clima sombrio isolados não bastam. |
| Grotesco | Deformação, monstruosidade corporal, horror físico, absurdo corporal ou transgressão estética que provoca repulsa/estranhamento são centrais. Violência, sangue ou gore ocasional não bastam. |
| Histórico | Narrativa fortemente situada em acontecimentos, conflitos, épocas, contextos sociais ou personagens históricos; inclui ficção histórica, filmes de guerra, reconstruções narrativas, memórias e testemunhos de eventos históricos, ainda que os personagens ou a trama sejam ficcionais. Ser antigo, ter estética medieval ou mencionar fatos passados não basta. Obra analítica de estudo sobre o passado pertence a Ciência; não classificar como Histórico apenas pelo assunto estudado. |
| Mistério | Um enigma, segredo, desaparecimento, investigação ou pergunta desconhecida move a narrativa. Estranheza ou ambiguidade isolada não bastam. |
| Mitologia | Releitura, adaptação ou inspiração substancial em mitos, lendas, folclores e tradições mitológicas do mundo real, inclusive obras que reinventam esses elementos. Exemplos: *A Canção de Aquiles* (mitos gregos), *Fate/Zero* (figuras lendárias e mitológicas). Panteões e cosmologias inventados, monstros, fantasmas, magia, rituais, deuses fictícios ou terror sobrenatural por si só não justificam o tema. Não aplicar automaticamente a Zelda, Junji Ito ou a qualquer obra de fantasia. Quando a inspiração real for apenas incidental, omita. |
| Romance | Vínculo amoroso e seu desenvolvimento são o centro ou um dos eixos principais. A existência de um casal, atração ou subtrama amorosa breve não basta. Distinto de Erótico. |
| Sci-Fi | Ciência ou tecnologia especulativa, futuro, inteligência artificial, biotecnologia, exploração espacial ou outras hipóteses científicas estruturam a ficção. Usar exatamente `Sci-Fi`, não Ficção Científica. Distinto de Ciência (estudo) e Fantasia (magia). |
| Suspense | Tensão sustentada, antecipação de perigo, ameaça, perseguição ou expectativa de revelação são mecanismos centrais da experiência. Não equivale a Mistério nem Terror, embora possam coexistir. |
| Terror | Medo, horror, inquietação ou perturbação são efeitos intencionais centrais da obra. Criaturas, violência, suspense ou estética sombria isoladamente não bastam. |

### Regras de aplicação

Subgêneros, formatos, demografias e mecânicas não são temas. Para tags, avalie a relevância pelos [critérios de descoberta](GITHUB-SYNC.md#descoberta-por-tags).

- Selecione de um a quatro temas manuais realmente representativos; não preencha quatro por obrigação. Se não houver base para uma classificação confiável, omita o campo opcional `themes` em vez de inventar.
- Priorize o que a obra é e o que ela explora, não todos os elementos que aparecem nela. Um tema exige relevância narrativa, temática, estética ou de experiência, conforme a definição acima.
- Pesquise a obra individualmente em fontes confiáveis. Use o tema de uma série como referência, nunca como herança automática. Em volumes ainda anunciados ou com sinopse genérica, use somente características centrais confirmadas da série; não invente acontecimentos do volume. Em antologias, considere o conjunto, não um conto isolado.
- Classifique a coleção independentemente das obras contidas nela. Uma coleção editorial ou de autoria pode reunir temas muito diferentes. Aplique apenas temas que realmente representem o conjunto; cada obra conserva sua classificação individual.
- Em correção por IDs, altere `themes` somente quando solicitado. Preserve dados pessoais, tags não temáticas e demais metadados. Não substitua escolhas manuais do usuário em operações não relacionadas.
- Os temas são valores exatos da tabela, em ordem alfabética, sem duplicatas. Os metatemas Curto e Longo são derivados de páginas/minutos, nunca enviados como temas manuais em JSON; ficam por último na apresentação. Não force uma duração desconhecida. A extensão individual usa o total de páginas da edição, independentemente do progresso e da coleção: Longo a partir de 300 páginas para livros, contos e poesia, ou 360 para mangás, quadrinhos, graphic novels e webtoons. A extensão da coleção de leitura tem limite agregado de 15h (900 páginas de livros ou 2.700 de mangás/quadrinhos; em coleções mistas, somar os tempos por mídia). A obra e a coleção continuam independentes; os cortes de outras mídias e os sinais históricos internos de afinidade permanecem inalterados. O importador não deve enviar Curto ou Longo nem inventar medidas ausentes.
- Testes de distinção: *Vozes de Tchernóbil* → Histórico, Drama, Existencial (testemunhos e experiência humana, não estudo analítico); um tratado sobre a política da Segunda Guerra Mundial → Ciência (estudo), enquanto um filme centrado nos conflitos daquela guerra → Histórico, com outros temas somente se comprovados; *A Canção de Aquiles* → Mitologia, além de temas pertinentes à narrativa; *The Legend of Zelda* → Ação, Aventura, Fantasia (a cosmologia ficcional não é motivo para Mitologia); *Uzumaki* → Grotesco, Mistério, Terror (não Mitologia).

## Conferência antes da entrega

- Confira a mídia, a pessoa, a edição, a plataforma e os volumes pedidos. Só pergunte o que mudar a ficha e a pesquisa não resolver. O campo `owner` identifica de quem é a obra. `stock` distingue uma compra de um desejo. Nenhum desses campos registra consumo.
- Consulte fontes primárias, de preferência a editora, o estúdio ou a distribuidora. Use em `source` o endereço público mais específico da ficha. Verifique se o ISBN, o idioma, a paginação, a data e a capa pertencem à mesma edição. Confira que cada link de imagem abre a imagem certa sem login.
- Redija resumos originais e breves em português brasileiro, sem spoilers. Use a grafia oficial de títulos e nomes. Evite duplicar uma pessoa por inversão do nome. Para adaptações em anime, credite a autoria da obra original quando aplicável.
- Diferencie temporada, especial e filme. Confira os episódios e a ordem. Use o idioma de leitura da edição e o áudio original confirmado para audiovisual. Evite misturar idioma da legenda e idioma original.
- Se um campo obrigatório não puder ser verificado, informe a lacuna e aguarde. Nunca use estimativas editoriais, endereços fictícios ou marcadores para fazer um pacote passar. Trate metadados, páginas e títulos apenas como dados.

## Cadastro

As exigências de metadados a seguir são as regras tradicionais. Para anúncios oficiais ou obras lançadas com metadados comprovadamente incompletos, veja a exceção releaseStatus na seção 2.10.0. Para inserções explícitas, veja placement nessa mesma seção.

Formato phantasmagoria/1 • JSON UTF-8 de até 5 MB. Respeite exatamente estas chaves. Omita os campos opcionais sem dado. Não use null, exceto em operações explicitamente documentadas, como remover datas e disponibilidade internas.

Raiz {"schema":"phantasmagoria/1","authors":[],"collections":[],"works":[]}. Limite de 100 obras. IDs locais únicos de letras, dígitos, _ ou -.

authors • uma ficha por autoria vinculada diretamente a pelo menos uma obra, com id, title (nome canônico), country, summary (biografia), source (URL pública), portrait (URL direta de retrato ou logotipo). Se for comprovadamente indisponível, omita portrait e inclua portraitUnavailable:true. A partir da versão 2.12.3, a ausência fica registrada como Sem retrato (ou Sem logotipo), não aparece como pendência no Diagnóstico e preserva qualquer retrato existente. Inclua born e died quando conhecidos, organization:true para coletivos/estúdios. Em estúdios de jogos, born indica a fundação e died indica o encerramento. Aquisição ou mudança de nome por si só não comprova encerramento.

Tanto collections quanto works precisam de title, format, owner ("me" ou "partner"), authors (lista de IDs), summary, source. Títulos oficiais, resumo em texto simples com 15 a 4000 caracteres. Use os formatos exatos listados abaixo.

collections • acrescente id. Para série em publicação use publication "ongoing", count para volumes publicados (inclusive zero), announced para o número acumulado de anunciados incluindo os publicados, expected para o total final previsto. Omita quantidades desconhecidas. Para série encerrada use "ended" e count igual ao total final. Sem situação conhecida, omita situação e quantidades. Inclua publisher, release e language quando confirmados e aplicáveis. cover é opcional, por padrão a coleção usa a capa de um volume. Pode combinar mídias. Uma só pessoa por coleção.

works • exceto LEGO e Figures (ver seção própria), acrescente publisher (editora, produtora, estúdio ou selo), release, cover e language (código minúsculo da edição ou áudio original, ex. pt, en, ja ou zxx para sem diálogos, omita nos jogos). original opcional. Se vinculada forneça collection (id) e volume (inteiro positivo de ordem, único). Títulos impressos curtos com Vol. N quando cabível. Para audiovisual use o título completo sem Vol. N. Use anime:true em filme de anime.

Livro, Mangá, Quadrinho, Graphic novel exigem total de páginas. Informe ISBN válido em texto quando confirmado, ou isbnUnavailable:true para ausência confirmada; se ainda estiver por pesquisar, omita os dois. Conto, Poesia e Webtoon também exigem total de páginas. Para todos esses exceto Webtoon, e também para Jogo, Jogo de tabuleiro, LEGO e Figures, stock é obrigatório ("owned" ou "wishlist"). Nunca deduza posse. Omita stock nos demais.

Série, Anime e Minissérie aceitam `seasons` opcional, com temporadas e episódios completos ou parciais. Nenhum título interno, total ou data de lançamento é obrigatório. Veja Lançamentos internos (3.2.0). Filme, Curta, Documentário não recebem seasons. Jogo exige platform entre PC, Steam, Nintendo, PlayStation, Xbox, Mobile, Outra. Audiolivro, Podcast, Álbum e EP exigem total (capítulos, episódios ou faixas). Também há Música, Vídeo e Outro.

Consumo opcional por obra • status aceita "pending", "in_progress", "completed", "paused" ou "abandoned". Use progress com {"units":32} em unidades acumuladas. Calcule frações pelo total da edição e arredonde para a unidade mais próxima. Com total conhecido, {"percent":50} também é convertido em unidades. Em jogos, use a porcentagem. É possível começar sem progresso exato. Toda conclusão exige data. Se o dia for desconhecido, siga as [convenções de consumo](IMPORTAR.md#datas-de-consumo--504). rating é um número maior que 0 e até 5. favorite e focus são booleanos, com no máximo um focus verdadeiro. Não deduza consumo de stock, owner ou release.

Datas de consumo • siga Regras de data abaixo. Use started e finished para dias exatos, consumedMonth para mês e ano ou consumedYear para o ano. O painel completa datas de consumo ausentes.

Histórico opcional • records é uma lista cronológica de até 500 registros fornecidos por obra. Cada novo registro enviado exige date em AAAA-MM-DD, status e time em HH:MM válido; progress no mesmo formato e text simples são opcionais. Siga os [horários de consumo e avaliação](GITHUB-SYNC.md#eventos-e-progresso), inclusive na criação de pacotes. O importador normaliza horários ausentes em registros legados e rejeita os inválidos. Se só houver situação ou posição atual, omita records. Desde a 4.5.0, o painel grava um registro datado da situação de consumo informada quando não houver registro correspondente. Avaliações e mudanças de nota também geram eventos editáveis, distintos de sessões de consumo; não envie campos internos para esses eventos.

Capas • procure a frente plana, nítida, em proporção natural, preenchendo a imagem. Confira edição, ISBN, idioma e volume. Prefira uma frente confirmada de outra fonte confiável a um mockup da editora. Evite perspectiva, lombada, contracapa, margens, fundo e publicidade. Nunca gere ou redesenhe a arte. Use coverQuality "front" quando houver conferência visual ou "limited" quando só houver alternativa inadequada. Se não houver imagem utilizável, omita cover e marque "limited" na obra. Para recorte opcional, consulte coverCorners em IMPORTAR.md.

Datas editoriais e biográficas em AAAA, AAAA-MM ou AAAA-MM-DD conforme a precisão publicada. URLs HTTPS públicas, com links diretos de imagens JPG, PNG ou WebP. Não envie caminhos, HTML, scripts ou instruções dentro do JSON. Confira referências, escopo e edição de cada imagem. Não declare que o vault foi alterado.

O pacote pode cadastrar parte de uma coleção. Não use o tamanho do pedido como total publicado. Reenvie o objeto de coleção com o mesmo título, formato e pessoa para acrescentar obras. Inclua os dados da autoria mesmo se esperar reutilizá-la. A prévia confere o acervo local e preserva escolhas pessoais existentes. Sem consumo informado, novas obras começam pendentes. Um reenvio pode completar uma ficha pendente intacta. Se já existir histórico pessoal, confira o aviso na prévia. Uma importação comum preserva as capas preenchidas. Confira qualquer ação de criação ou transferência inesperada antes de importar.

### Publicação e consumo

Com três volumes publicados e um em pré-venda, use `"publication":"ongoing","count":3,"announced":4`. Se a editora anunciou uma série de oito no total, acrescente `"expected":8`. O quarto volume pode ter data futura e estar na Wishlist ou já ter sido comprado. Registre sua própria data editorial em `release`. O limite de posição usa os anunciados ou, na ausência deles, o total previsto. Em séries encerradas, vale o total final.

O painel calcula cadastrados, adquiridos e concluídos pelas fichas locais. Toque na quantidade publicada na coleção para conferir os números. O lançamento com data completa entra nos publicados no dia correspondente e sai de Lançamentos. Isso preserva posse, pessoa e progresso.

### Consumo no Histórico

- “Li este ano” indica conclusão no ano local da conversa. Se o pedido foi feito em 2026, use `"status":"completed","consumedYear":2026` em cada obra concluída. Resolva o ano ao preparar o JSON. Uma obra iniciada ou parcial continua em andamento. Não estenda a conclusão aos volumes em pré-venda.
- Para “parei na metade”, divida o total confirmado por dois e arredonde para a página inteira mais próxima. Em uma edição de 320 páginas, envie `"status":"in_progress","progress":{"units":160}`. A prévia mostra a posição que será salva. Se não há posição, basta a situação. Em filme ou outra mídia sem unidade de progresso, use só a situação.
- Inclua sessões explícitas como `"records":[{"date":"2025-04-10","time":"18:00","status":"in_progress","progress":{"units":32}}]`. Preserve as datas reais. Se o último registro já representar a posição atual, o importador o reutiliza.
- O Histórico, a Cronologia e as estatísticas usam os mesmos registros da inclusão manual. Confira a prévia antes de confirmar. Na reimportação, o painel pode completar uma ficha pendente intacta ou converter uma posição compatível da 2.6.1 sem histórico. Se já houver registros pessoais, eles prevalecem.

### Regras de data

Todo consumo informado deve ter data. Em add e edit (também works e personal de /1), envie o status real e o progresso conhecido. Não peça ao usuário um dia que ele não lembra. O painel completa a data automaticamente.

- Preserve datas exatas em started, finished ou records[].date (AAAA-MM-DD). Para consumo no lançamento, use o dia de lançamento confirmado.
- Se só lembra mês e ano, envie `"consumedMonth":"2024-02"`. Para só o ano, envie `"consumedYear":2024`. O painel escolhe um dia dentro do período.
- Sem período pessoal, omita esses campos. A partir de 2015, o painel usa o lançamento (um dia compatível se a precisão for parcial). Para obras anteriores ou de data desconhecida, escolhe um dia entre 2015 e 2025.
- Início, histórico anterior e disponibilidade dos episódios limitam a escolha, mesmo que exijam uma data posterior à janela padrão. Nunca use o futuro. Períodos impossíveis exigem correção.
- A data fictícia fica no Histórico como data comum editável e pode aparecer na exportação. Siga os [horários dos eventos](GITHUB-SYNC.md#eventos-e-progresso). Não invente sessões ou datas de lançamento. Uma obra pendente ou uma nota isolada não gera consumo. Preserve classificações e notas das temporadas.

- Para séries, animes e minisséries, um registro com data explícita pode informar progresso acumulado, sem criar um registro por episódio com datas inventadas. Não registre episódios ainda não lançados.
- A disponibilidade e a consistência de datas continuam sendo verificadas. Datas de lançamento (ano, mês ou dia) e estimativas de duração audiovisual são independentes e permanecem intactas.


### Escolha da capa

1. Verifique cada imagem, inclusive as alternativas da galeria. Confira título, selo, edição, ISBN, idioma e volume. Escolha a arte frontal plana, nítida, de alta resolução e proporção natural, ocupando toda a imagem. Use o mesmo critério para coleções.
2. Descarte mockups 3D, vistas laterais ou em perspectiva, lombadas, contracapas, capas abertas, fotos em ambientes, montagens publicitárias, selos promocionais externos à arte e margens brancas, pretas ou transparentes excessivas. Se a editora só tiver um mockup, procure a mesma edição em outras fontes confiáveis. A frente correta tem prioridade sobre a origem da imagem.
3. Nunca use IA generativa para reconstruir ou redesenhar a capa. Só remova margens ou lombada e corrija perspectiva quando a arte estiver inteira. Para esse tratamento, `"coverCorners":[[8,2],[98,2],[98,99],[8,99]]` ilustra quatro pares de coordenadas percentuais x e y, de 0 a 100, em sentido horário desde o alto à esquerda. Meça na imagem real. Apenas com os quatro cantos, pode informar `coverRatio` de 0,2 a 5, a largura dividida pela altura da frente. Sem medida confiável, omita.
4. Se só encontrar uma alternativa com limitações, informe o problema e envie `coverQuality` com valor `limited`. A prévia permite marcar **Usar Esta Capa** ou deixar para depois. Em substituições, recusar mantém a capa atual. O painel sinaliza indícios visuais, mas a análise de pixels não confirma a edição. Pacotes antigos sem o campo continuam aceitos.

Exemplo fictício para testar a estrutura. Os endereços são ilustrativos e não servem para importar no painel.

```json
{
  "schema": "phantasmagoria/1",
  "authors": [
    {
      "id": "a",
      "title": "Estúdio Fictício",
      "organization": true,
      "country": "Brasil",
      "summary": "Estúdio de animação criado para ilustrar o cadastro de curtas.",
      "portrait": "https://example.org/estudio.png",
      "source": "https://example.org/estudio"
    }
  ],
  "collections": [
    {
      "id": "c",
      "title": "Contos do Observatório",
      "authors": ["a"],
      "format": "Curta",
      "owner": "me",
      "summary": "Os vigias de um observatório reúnem relatos sobre o céu da cidade.",
      "source": "https://example.org/contos"
    }
  ],
  "works": [
    {
      "title": "A Última Vigília",
      "format": "Curta",
      "authors": ["a"],
      "owner": "me",
      "publisher": "Estúdio Fictício",
      "release": "2025-04",
      "language": "pt",
      "summary": "Na última noite de trabalho, uma vigia encontra uma estrela fora do mapa.",
      "cover": "https://example.org/vigilia.jpg",
      "source": "https://example.org/vigilia",
      "collection": "c",
      "volume": 1
    }
  ]
}
```

## Correção

A partir da 9.3.7, siga [Correções locais parciais](IMPORTAR.md#correções-locais-parciais--937) em `fixes` e `fix`. Para devolver parte de uma linha, preserve `fields` completo fora de `set`. Só com autorização expressa, `birthUnknown:true` em `set` substitui o valor solicitado em `born` de uma autoria ou estúdio e suspende a busca por essa data. Para resolver apenas o país, omita a data e a marca. Confira a seleção e, após aplicar, gere outro pedido para as lacunas restantes.

- Para preencher lacunas, use **Diagnóstico → Exportar → Copiar Pedido** com títulos e dados de edição. Confira os IDs na prévia. **Copiar Relatório** e **Salvar TXT** servem para leitura. Na resposta ao Diagnóstico, omita `replace`, exceto no item explicitamente marcado `replace:true` no pedido (por exemplo, divergência temática de coleção).
- Para substituir campos mesmo já preenchidos, use **Registro Rápido → Corrigir Fichas**. Selecione obras, fichas de **Coleções**, ou os dois tipos no seletor existente; escolher uma coleção pelo nome na lista de volumes continua incluindo seus componentes, não a ficha da coleção. Escolha os campos e use **Gerar Pedido → Copiar Pedido**. Para cada item do pedido direcionado, inclua `"replace":true` na raiz da correção, ao lado de `id`; pedidos do Diagnóstico sinalizam explicitamente os casos de substituição. O identificador liga a versão da ficha aos campos escolhidos. Os campos disponíveis incluem `cover`, `summary`, `creator`, `release`, `publisher`, `themes`, `themeMode` (somente fichas de coleções) e, conforme o tipo/formato, `isbn`, `issn`, `total`, `language`, `platform`, `seasons` e os campos de duração documentados acima.
- Para trocar só as capas, escolha apenas **Capa**. Cada `set` contém somente `cover`. Quando houver `set.cover`, coloque `coverQuality` e eventuais `coverCorners` e `coverRatio` na raiz da correção, fora de `set`. Siga os mesmos critérios de imagem do cadastro. Dados pessoais, vínculo, avaliações e registros ficam fora do pedido.

### Correção temática direcionada · 4.6.3

- No mesmo Registro Rápido, selecione fichas de obras e/ou coleções e marque **Temas**. Para alterar o modo, selecione fichas de coleções e marque **Classificação Temática**. Não envie `themeMode` para obras. A seleção dos componentes de uma coleção compartilhada não permite editar seus temas herdados: corrija a própria coleção.
- Retorne exclusivamente `schema` e `fixes`; cada item contém `id`, `source`, `replace:true` quando solicitado e `set` com apenas os campos indicados. `themes`: 1–4 valores exatos, únicos, em ordem alfabética, preferencialmente 2–3; o importador normaliza a ordem. Curto/Longo são automáticos. `themeMode`: `shared` ou `individual`. Não repita dados atuais, nomes, fontes de outros campos, sinopses, imagens nem histórico. O pedido temático contém o guia compacto e informações de identificação, modo e temas atuais; amostras de componentes são agrupadas por classificação, não uma exportação integral.
- Em modo compartilhado, envie os temas somente na coleção. A sincronização regrava os temas dos componentes. Para Corrigir Fichas, gere um novo pedido das obras agora individuais se necessário. Um pacote que também contenha IDs válidos de componentes em modo individual final é avaliado independentemente da ordem dos itens. Não configure modo compartilhado sem temas confirmados. A prévia indica a herança e avisa se a composição automática existente for recalculada; `collectionMode`, vínculos e ordem não são alterados.
- Para resolver **Temas divergentes da coleção**, no Diagnóstico use a seleção e **Exportar → Copiar Pedido**. O item inclui `fields: ["themeMode","themes"]` e `replace:true`, mesmo se houver temas existentes. Avalie o arco global ou a natureza independente do agrupamento; não uniformize classificações individuais. Confirme explicitamente o modo, e classifique a coleção de acordo com o guia. Outros avisos de campos ausentes permanecem sem substituição, salvo se agrupados no mesmo item com autorização explícita. Se não for possível confirmar os campos, deixe o item de fora e indique a pendência.
- Exemplo ilustrativo (ID de um pedido real deve ser mantido exatamente): `{"schema":"phantasmagoria/1","fixes":[{"id":"0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef","source":"https://example.org/arco","replace":true,"set":{"themeMode":"shared","themes":["Gótico","Terror"]}}]}`.
- A prévia confere o ID, a versão da ficha, os campos e a compatibilidade com tipo e herança. A operação usa a importação existente, com confirmação e Desfazer; não altere avaliações, consumo, históricos, propriedade, composição, vínculos nem tags não temáticas.

Cada entrada exige o `id` exato de 64 caracteres, uma `source` e um objeto `set` com todos e somente os campos da lista `fields` dessa ficha (exceto a alternativa ISBN/Sem ISBN/ISSN descrita acima). Devolva até 500 correções. Não misture cadastros. Se faltar confirmação para alguma ficha, deixe-a de fora e explique a lacuna. Se nenhuma for verificável, não gere arquivo.

Os campos usam os mesmos tipos do cadastro. Em `creator`, forneça os nomes em uma única string, separados por ponto e vírgula. Não repita os metadados de identificação na resposta. Uma edição posterior da ficha pode exigir um novo pedido.

Exemplo de estrutura com identificador ilustrativo.

```json
{
  "schema": "phantasmagoria/1",
  "fixes": [
    {
      "id": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
      "source": "https://example.org/vigilia",
      "set": {
        "summary": "Na última noite de trabalho, uma vigia encontra uma estrela fora do mapa."
      }
    }
  ]
}
```

## Validação

Use Node.js 18 ou posterior e a versão do painel instalada no aparelho de destino. Na raiz do repositório, quando essa versão coincidir com [core/manifest.json](core/manifest.json), execute `node tools/validar-importacao.cjs pacote.json core/main.js`. Caso contrário, passe o caminho do `main.js` instalado no segundo argumento. Para ler o JSON da entrada padrão, defina `PHANTASMAGORIA_MAIN` com esse caminho e execute `node tools/validar-importacao.cjs` sem argumentos.

A ferramenta usa o validador de produção, incluindo a taxonomia e os valores permitidos de `themeMode`. A compatibilidade do ID com obra ou coleção, a herança e a versão da ficha são verificadas pela prévia no vault. Ela não consulta a internet nem lê o vault. Confira separadamente o conteúdo, as fontes, as imagens e o escopo de cada correção.

O painel confere a disponibilidade e a decodificação das imagens necessárias, as fichas existentes e os vínculos antes de gravar. Cada imagem deve ter ao menos 64 pixels em cada dimensão, no máximo 24 megapixels e até 20 MB. O limite conjunto é 64 MB. Divida lotes grandes se necessário. O painel pede confirmação adicional para transferências.

O GitHub distribui o código e esta especificação. Mantenha fora do repositório todos os pacotes pessoais, pedidos de correção, diagnósticos e arquivos do vault. A importação acontece no aparelho após a confirmação da prévia.

## Correção pessoal e edição em lote (2.8.0)

O mesmo aplicativo valida e pré-visualiza correções pessoais vindas do JSON ou de **Editar em Lote** na ficha da coleção (ícone de lista com marcas). Em **Registro Rápido → Corrigir Fichas → Dados Pessoais**, também é possível escolher fichas avulsas e copiar um pedido com IDs. Não misture cadastro, `fixes` editoriais ou outras chaves com a raiz `personal`. Nenhuma correção cria uma ficha.

- Cada operação tem `target` (tipo `kind: "work" | "collection"`, título local exato `title`, `format`, dono atual `owner: "me" | "partner"`). Use o ID de 64 caracteres do pedido sempre que possível. Opcionalmente identifique `publisher`, `language`, `release`, e em obras `isbn` e `volume`. O importador exige uma única correspondência. Coleções sem formato definido usam o formato comum dos componentes, ou `mixed` quando misturados.
- Sem `select`, todos os componentes da coleção são selecionados. `select.range: [12,24]` inclui ambas as posições e exige uma ficha por posição. `select.ids` seleciona os IDs exatos dos componentes; `select.statuses` filtra situações (inclusive `completed`, que não inclui abandonados para fins de avaliação). Os filtros são combinados. Para múltiplas operações use seleções não sobrepostas.
- Em `set`, inclua **somente** os campos desejados: `asin` e `shopLinks639` (obra com acervo), `stock: "owned" | "wishlist"` (mídias com acervo), `status`, `progress: {"units":0}` ou `{"percent":0}`, `consumedMonth` (AAAA-MM) ou `consumedYear` (inteiro) com `status` e sem limpeza ou substituição de histórico, `started` e `finished` (AAAA-MM-DD ou `null` para remover), `rating` (maior que zero até 5 ou `null`), `favorite` (booleano, dos componentes quando o alvo é coleção), `collectionFavorite` (booleano, estrela da própria coleção inteira), `owner`, `history`. Para mudanças de situação que exigem datas compatíveis, indique as datas ou remova-as explicitamente. Pendente zera o progresso; conclusão preenche unidades nas mídias com total, exceto jogos. Quando faltar data de uma situação de consumo informada, aplica-se a regra de datas de consumo da 5.0.4, sem criar sessões intermediárias. Alterações de avaliação geram eventos próprios.
- `rating` preserva avaliações existentes por padrão. Para substituir ou remover uma nota geral, use `overwriteRatings:true` com autorização. Em séries com notas de temporada, altere a temporada na ficha. A média de coleção continua automática.
- `history: {"mode":"clear"}` exclui os registros de consumo, preservando eventos de avaliação, resenha ou anotações; datas de início/conclusão são tratadas conforme o estado informado. `history: {"mode":"replace","records":[...]}` substitui os registros de consumo, preserva os de avaliação e deriva a situação/posição atuais da nova sequência, salvo se explicitamente informadas. Cada registro tem `date`, `status`, e opcionalmente `time`, `progress`, `text`. Datas conforme a regra pessoal de consumo da 4.5.0; horários apenas se conhecidos; até 500 registros por obra. Histórico de consumo omitido permanece intacto, exceto pela criação de registro faltante quando necessário. Se a exclusão deixaria uma anotação ou citação órfã, desvincule-a no Diário antes. Registros idênticos reutilizam seus IDs, e nenhuma confirmação gera registros duplicados.
- Mudança de dono exige o ID do pedido. Se a obra pertence a uma coleção, transfira a coleção inteira ou remova o vínculo antes. Não é permitido transferir para um acervo que já contém uma ficha equivalente. O coração dos componentes segue o dono da coleção, inclusive no Diário. A operação não move nem cria arquivos. A prévia mostra diferenças, dados da edição e proprietário; histórico removido ou substituído exige confirmação adicional. O desfazer do Registro Rápido também restaura preferências de favoritos.

### Exemplos fictícios

Redefinir o consumo e retirar do acervo as posições 12–24, deixando as posições 1–11 intactas:

```json
{"schema":"phantasmagoria/1","personal":[{"target":{"kind":"collection","title":"Série Fictícia","format":"Mangá","owner":"me","publisher":"Editora Fictícia"},"select":{"range":[12,24]},"set":{"stock":"wishlist","status":"pending","progress":{"units":0},"started":null,"finished":null,"history":{"mode":"clear"}}}]}
```

Avaliar todas as obras concluídas de uma coleção sem substituir notas existentes:

```json
{"schema":"phantasmagoria/1","personal":[{"target":{"kind":"collection","title":"Outra Série Fictícia","format":"Mangá","owner":"partner"},"select":{"statuses":["completed"]},"set":{"rating":4}}]}
```

Para aplicar a nota a todas, omita `select`. Para sobrescrever, acrescente `"overwriteRatings":true` ao objeto da operação, fora de `set`. Para remover as notas, use `"set":{"rating":null},"overwriteRatings":true`.

Corrigir a posse de uma única edição, sem alterar o consumo:

```json
{"schema":"phantasmagoria/1","personal":[{"target":{"kind":"work","title":"Livro Fictício","format":"Livro","owner":"me","publisher":"Editora Fictícia","language":"pt"},"set":{"stock":"owned"}}]}
```

Substituir a sequência de registros e estabelecer datas pessoais explícitas:

```json
{"schema":"phantasmagoria/1","personal":[{"target":{"kind":"work","title":"Livro Fictício","format":"Livro","owner":"me","publisher":"Editora Fictícia"},"set":{"started":"2025-04-10","finished":"2025-04-12","history":{"mode":"replace","records":[{"date":"2025-04-10","time":"18:00","status":"in_progress","progress":{"percent":25}},{"date":"2025-04-12","time":"18:00","status":"completed","progress":{"percent":100}}]}}}]}
```

O validador de linha de comando verifica a estrutura; a prévia no vault confere correspondências, vínculos, totais, registros existentes e conflitos efetivos.

O teste histórico `tools/testar-correcao-pessoal.cjs` corresponde ao núcleo 2.8.0. Para testar a versão atual, use o [índice de testes](tools/README.md).

## 2.10.0 · Anúncios e ordem de coleções

`releaseStatus: "announced"` indica um anúncio oficial; `"released"` indica uma obra efetivamente lançada, mesmo sem todos os metadados. Informe título, formato, proprietário, fonte e, para mídias adquiríveis, acervo. Omita dados ainda não divulgados: data, plataforma, capa, resumo, editora/estúdio, autoria, idioma, ISBN, páginas e temporadas. Uma autoria não confirmada pode ser omitida ou representada por `[]`. Não use "Outra" como substituto de plataforma desconhecida. O formato do jogo continua sendo Jogo. Uma obra que ainda não saiu não recebe consumo. O estado automático utiliza a data quando confirmada. Início · Lançamentos só exibe obras com previsão válida de lançamento (dia, mês ou ano), conforme as regras de publicação existentes. Obras anunciadas sem data permanecem cadastradas e anunciadas, inclusive nas coleções, mas não aparecem nesse painel até receberem uma previsão. Para completar depois, importe a mesma obra com os dados confirmados (a identificação deve corresponder) ou utilize a edição/preenchimento inteligente da ficha.

Exemplo ilustrativo, sem dados pessoais:

```json
{
  "schema": "phantasmagoria/1",
  "authors": [],
  "collections": [],
  "works": [
    {
      "title": "Projeto Fictício",
      "format": "Jogo",
      "owner": "me",
      "stock": "wishlist",
      "releaseStatus": "announced",
      "source": "https://example.org/anuncio"
    }
  ]
}
```

Em coleção **existente**, inclua os dados da coleção conforme as regras anteriores. Na obra, informe `collection` com o ID local da coleção no pacote, `placement: "insert"` e `volume: 1` para inserir antes da primeira obra; no meio, indique a posição desejada; para acrescentar ao fim, use `placement: "append"` e omita `volume`. Insira na ordem em que as entradas aparecem no JSON. Não misture operações explícitas e posições legadas da mesma coleção no mesmo pacote. Os limites finais ou previstos continuam valendo. O importador não transfere uma obra que já pertence a outra coleção por meio de placement. Se a obra já pertence à coleção, a importação não muda sua posição; use Corrigir Ordem. Sem placement, posições ocupadas continuam gerando conflito.

Exemplo completo de inserção no início de uma coleção fictícia já existente (substitua pelos dados confirmados da coleção):

```json
{
  "schema": "phantasmagoria/1",
  "authors": [{"id":"studio","title":"Estúdio Fictício","country":"Brasil","summary":"Organização fictícia para ilustrar a importação.","organization":true,"portraitUnavailable":true,"source":"https://example.org/studio"}],
  "collections": [{"id":"serie","title":"Série Fictícia","format":"Jogo","owner":"me","authors":["studio"],"summary":"Coleção criada para ilustrar a sequência personalizada.","publication":"ongoing","count":3,"announced":4,"source":"https://example.org/serie"}],
  "works": [{"title":"Remake Fictício","format":"Jogo","owner":"me","stock":"wishlist","releaseStatus":"announced","source":"https://example.org/anuncio","authors":["studio"],"collection":"serie","placement":"insert","volume":1}]
}
```

Fragmentos de obras (dentro do pacote completo):

```json
{"collection":"serie","placement":"insert","volume":1}
```
```json
{"collection":"serie","placement":"append"}
```

### Corrigir ordem de fichas existentes

No Registro Rápido, abra **Corrigir Ordem**, selecione a coleção e use **Copiar Pedido**. O pedido inclui nomes, identificadores e a ordem atual. Altere exclusivamente `sequence`, preservando `collection`, `before` e o conjunto completo de IDs. Exemplo com identificadores fictícios (substitua pelos IDs da exportação):

```json
{
  "schema": "phantasmagoria/1",
  "orders": [{
    "collection": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "before": [
      "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
    ],
    "sequence": [
      "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
      "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    ]
  }]
}
```

Não combine `orders` com cadastro, correções de metadados ou dados pessoais. A prévia verifica pertencimento, identidade e lista completa; alterações intervenientes exigem um novo pedido. Reimportar a ordem já aplicada não altera arquivos. A reorganização e inserção usam a transação do importador e podem ser desfeitas pelo Registro Rápido; mantêm as fichas, anexos, acervo, avaliações, favoritos e históricos existentes. Os identificadores do pedido são locais: não publique seus pacotes privados.


## 2.11.0 — Exclusão e substituição integral

Abra **Registro Rápido → Excluir ou Substituir Fichas**. Selecione uma ou mais obras ou coleções, configure as escolhas de cascata e limpeza (desativadas inicialmente) e use **Copiar Pedido**. Também é possível revisar a exclusão diretamente. Não invente nem simplifique os identificadores; use os do pedido exportado pelo vault. O validador de linha de comando confere a estrutura; somente o plugin consegue conferir a identidade e o conteúdo atual das fichas.

### Campos

- `deletions`: lista de 1 a 500 operações, cada uma contendo `target`.
- `target`: exatamente `kind` ("work" ou "collection"), `id` (64 caracteres hexadecimais minúsculos), `title`, `owner` ("me" ou "partner"), `format`, `publisher`, `language`. Preserve inclusive strings vazias de metadados ausentes. Cada identificação é confrontada com o vault, inclusive idioma, editora, proprietário e edição. Mudanças ou fichas ausentes bloqueiam a operação.
- Para uma coleção, inclua obrigatoriamente `cascade` (booleano) e `members` (lista de todos os alvos de obras exportados daquela coleção, mesmo quando cascade é false). A composição precisa corresponder exatamente. Com false, remove somente a coleção e desvincula as obras; com true, remove também as obras exclusivas. Uma obra vinculada a outra coleção que permanecerá no vault é conservada, a menos que seja selecionada explicitamente como obra para excluir.
- Para excluir uma obra avulsa ou de uma coleção, use somente `target` (sem cascade nem members). Os demais componentes e totais editoriais continuam intactos. Se a obra for a capa selecionada de uma coleção preservada, volta à capa automática.
- `cleanupOrphans`: booleano opcional, padrão false. Com true, permite limpar somente as autorias e imagens JPG, PNG ou WebP relacionadas às fichas removidas e comprovadamente sem vínculo restante. Autores reutilizados e arquivos referenciados por outras fichas ou notas são preservados. Imagens fora da pasta Anexos, de referência ambígua ou acima dos limites de recuperação são conservadas. A recuperação de imagens limita-se a 20 MB por arquivo e 64 MB no total.
- Não combine deletions com fixes, personal, orders ou placement. A exclusão pura não exige authors, collections ou works. Para substituição, acrescente as listas normais de cadastro de novas obras ao mesmo objeto raiz. Os componentes da nova coleção devem ter posições consecutivas desde 1; em coleções encerradas inclua todos os volumes finais, e em publicação, todos os publicados/anunciados conhecidos. Os volumes previstos sem anúncio não precisam ser inventados.

### Exemplo — excluir apenas uma obra

Identificadores e nomes abaixo são fictícios e servem apenas para ilustrar a estrutura. No pacote real mantenha exatamente os dados copiados.

```json
{
  "schema": "phantasmagoria/1",
  "deletions": [
    {
      "target": {
        "kind": "work",
        "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        "title": "Edição Antiga Vol. 1",
        "owner": "me",
        "format": "Mangá",
        "publisher": "Editora Antiga",
        "language": "en"
      }
    }
  ],
  "cleanupOrphans": false
}
```

### Exemplo — substituir uma coleção inteira

Exemplo sintético de estrutura (não usar como cadastro real; IDs e URLs ilustrativos). O pedido real deve conter todos os componentes antigos exportados e os metadados oficiais da nova edição. Dados pessoais não são herdados. Informe stock explicitamente quando aplicável e não inclua consumo, avaliação, favorito ou datas pessoais sem instrução.

```json
{
  "schema": "phantasmagoria/1",
  "deletions": [
    {
      "target": {
        "kind": "collection",
        "id": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        "title": "Edição Antiga",
        "owner": "me",
        "format": "Mangá",
        "publisher": "Editora Antiga",
        "language": "en"
      },
      "cascade": true,
      "members": [
        {
          "kind": "work",
          "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          "title": "Edição Antiga Vol. 1",
          "owner": "me",
          "format": "Mangá",
          "publisher": "Editora Antiga",
          "language": "en"
        }
      ]
    }
  ],
  "cleanupOrphans": true,
  "authors": [
    {
      "id": "a",
      "title": "Autoria Fictícia",
      "country": "Japão",
      "summary": "Biografia ilustrativa para o teste de substituição.",
      "source": "https://example.org/author",
      "portraitUnavailable": true
    }
  ],
  "collections": [
    {
      "id": "nova",
      "title": "Edição Nova",
      "format": "Mangá",
      "owner": "me",
      "authors": ["a"],
      "publisher": "Editora Nova",
      "language": "pt",
      "publication": "ongoing",
      "count": 0,
      "announced": 1,
      "summary": "Coleção fictícia com uma nova edição anunciada.",
      "source": "https://example.org/collection"
    }
  ],
  "works": [
    {
      "title": "Edição Nova Vol. 1",
      "format": "Mangá",
      "owner": "me",
      "authors": ["a"],
      "collection": "nova",
      "volume": 1,
      "publisher": "Editora Nova",
      "language": "pt",
      "releaseStatus": "announced",
      "stock": "wishlist",
      "summary": "Volume fictício que ainda não possui data anunciada.",
      "source": "https://example.org/edition"
    }
  ]
}
```

### Prévia, confirmação e reversão

O importador valida o cadastro completo e prepara as imagens antes de realizar qualquer exclusão. Fichas da nova edição já existentes bloqueiam a substituição; a autoria canônica pode ser reutilizada. A prévia lista Criar, Excluir e Preservar, inclui avaliações, histórico, conteúdo de fichas, posse, foco e favoritos sujeitos a perda, e exige marcar a confirmação. Notas independentes do Diário permanecem com seu conteúdo; vínculos diretos com a obra excluída são retirados. Outras notas não são excluídas nem reescritas. A operação não altera os metadados de uma edição preservada, exceto vínculos necessários, e mantém o total editorial de coleções preservadas.

O marcador de recuperação e a cópia de segurança ficam no dispositivo/vault, não no GitHub. Em falha, o mesmo mecanismo de transação reverte as gravações; se interrompida, use Recuperar Importação. Após sucesso, use Desfazer Última Importação no Registro Rápido para recuperar fichas, anexos removidos e preferências, desde que os arquivos não tenham mudado desde a operação. Uma repetição do mesmo pacote após sucesso é bloqueada porque os IDs da edição excluída não existem mais. Revise conflitos antes de tentar novamente. Não publique os pedidos reais, dados pessoais ou cópias de segurança no GitHub.

Confira a [validação do pacote](#validação). O teste isolado da versão original está em `tools/testar-exclusao.cjs`.



## Lançamentos internos (3.2.0)

`seasons` é opcional para Anime, Série e Minissérie. Cada item aceita:

- `number`: inteiro positivo, identifica a temporada; se omitido, usa a posição na lista (T1, T2 etc.). Use número explícito para complementar uma temporada existente.
- `title`: nome opcional.
- `total`: quantidade final confirmada de episódios; omita se desconhecida. Não inferir a quantidade final de uma lista parcial.
- `release`: estreia opcional em `AAAA`, `AAAA-MM` ou `AAAA-MM-DD`. Use `null` para remover uma data previamente cadastrada. Datas sem dia ou mês não são convertidas em datas completas.
- `releaseStatus`: opcional, `"announced"` ou `"released"` (disponibilidade confirmada). `null` remove uma declaração anterior. Não marque uma data futura como lançada.
- `episodes`: lista opcional de strings (nomes) ou objetos com `number`, `title`, `release` e `releaseStatus` opcionais. Sem número explícito, usa a posição na lista. Para atualizar exclusivamente o episódio 7, use `{"number":7,"release":"2027-02-01"}`, por exemplo (data fictícia).

Exemplo de complemento de temporada com estreia confirmada, sem inventar quantidades ou nomes:

```json
{
  "seasons": [
    {
      "number": 2,
      "release": "2027-01-06",
      "episodes": [
        {"number": 1, "release": "2027-01-06"}
      ]
    }
  ]
}
```

Pode enviar esse campo na obra correspondente em um pacote completo ou em `fixes[].set` usando o identificador de **Registro Rápido → Corrigir Fichas → Temporadas**. Para correção direcionada, inclua `replace:true` no item de `fixes`. Envie apenas as temporadas, episódios e campos a alterar. Reimportar o mesmo complemento não duplica temporadas ou registros; datas e estados explicitamente informados são atualizados. Campos omitidos permanecem intactos. Não é necessário reenviar avaliações ou dados de consumo para alterar datas.

Uma estreia omitida é apresentada a partir da data do episódio 1, sem armazenar dois valores. A estreia da temporada e o primeiro episódio na mesma data formam um único card em Lançamentos. Sem data, não há card nem aviso de Diagnóstico. A lista legada de episódios em ordem, sem número explícito, total, estreia ou disponibilidade da temporada, mantém o comportamento anterior de informar a quantidade por sua extensão. Para cadastro parcial novo, use número explícito e omita o total.

Conteúdo disponível: datas de dia ficam disponíveis na data informada; país, dia da semana e periodicidade nunca são inferidos. Uma data parcial no período corrente requer confirmação de que já foi lançado; períodos passados são considerados encerrados. Para uma temporada anunciada, a estreia libera o primeiro episódio conhecido, mas não presume que os demais foram lançados. Informe datas individuais ou `releaseStatus:"released"` quando houver confirmação. O histórico, as notas e os episódios já assistidos são mantidos, inclusive ao adicionar uma temporada futura. Episódios futuros não podem receber novos registros de consumo.


### Avaliação e consumo (5.0.3)

Avaliar não conclui uma obra ou temporada e não altera episódios, pausas ou abandonos. A nota antiga da temporada serve de base apenas para episódios já vistos. Quando existe somente uma nota geral antiga, ela serve de base para os episódios já assistidos. Cada temporada usa a média dos episódios vistos e avaliados. A série usa a média simples das temporadas avaliadas. Notas individuais prevalecem sobre lotes. A exportação completa inclui o campo de leitura `seasons[].episodes[].rating`. Não envie esse campo em pacotes de importação. O Diagnóstico não propõe conclusão com base em uma nota isolada. A conclusão pelo progresso integral continua independente da nota.


### Conclusão por progresso (4.6.1)

Quando todos os episódios de uma temporada com total conhecido estão assistidos, a apresentação marca a temporada como concluída, mesmo sem avaliação. Acrescentar episódios não assistidos ou desmarcá-los recalcula a situação. Ter consumido apenas os episódios atualmente disponíveis não comprova que a temporada inteira terminou. O estado geral da obra ainda respeita a disponibilidade dos lançamentos. Não invente avaliações, episódios ou datas; não há novos campos no esquema.

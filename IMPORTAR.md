# Phantasmagoria 8.1.1 · Importar e corrigir

Para consultar ou editar dados sincronizados, siga o [guia de GitHub Sync](GITHUB-SYNC.md#consulta-remota). O Registro Rápido mantém os schemas /1 e /2. Não use o ID remoto como ID de correção nem envie a exportação privada para `sync/`.

## Classificação semântica · 8.1

Para classificar fichas existentes, use `{"schema":"phantasmagoria/2","op":"semantic","rows":[{"id":"ID_ATUAL","semanticIds":["ID_CANONICO"]}]}`. O ID identifica a ficha no Sync ou a ref da exportação vigente. `title` opcional protege contra renomeações. Até 5.000 linhas de objetos, sem `columns`. Novas obras entram primeiro pelo fluxo normal.

Consulte [os conceitos](GITHUB-SYNC.md#tags-no-github-sync--81) ou `semantic.concepts` da exportação. Reutilize IDs e sinônimos, independentemente das notas. Se necessário, inclua `concepts` no topo, chaveado por novos IDs estáveis, com `name`, `definition`, `aliases` opcionais e relações justificadas. Use a ficha principal de cada obra, a coleção para herança e `semanticMode` para escolher `shared` ou `individual`. `semanticParts` aceita listas por temporada ou episódio.

Confira a edição e o enredo em fontes específicas. Em antologias, procure eixos recorrentes. Em séries antológicas, separe as temporadas. Se o título for ambíguo, verifique o conteúdo antes de classificar. Use `review:true` apenas para deixar desmarcada uma hipótese ainda incerta. Uma proposta assim preserva classificações já recebidas, inclusive por temporada. Somente uma substituição solicitada admite `replace:true` na linha, com a lista completa do campo. Revise no painel. O validador de linha de comando sem vault exige os conceitos referenciados no próprio pacote. Os demais fluxos de importação permanecem inalterados.

## Edições da mesma obra · 7.0

Use `phantasmagoria/2` com `op:"editions"` apenas por solicitação explícita. Essa operação usa objetos, sem columns ou rows. Confirme conteúdo, autoria, volume e perfil. Para obras distintas use coleção. Informe refs atuais das edições existentes e/ou add.works para novas edições. Declare nota e leituras uma vez na obra. Confira a [referência](IMPORTAR-REFERENCIA.md) e o [exemplo fictício](examples/edicoes-7.json). Se houver divergências, use o Diagnóstico.

**Impressos** — Use em `release` somente a data da edição cadastrada. Verifique ISBN, editora, volume, idioma e, se disponível, paginação. Preserve o período já cadastrado ao aumentar a precisão. Nunca use a primeira publicação da obra ou outra edição para preencher lacunas. Sem confirmação, omita a data em cadastros e preserve a existente em correções.

Use um único JSON UTF-8 de até 5 MB no Registro Rápido. Prefira `phantasmagoria/2` para lotes repetitivos. O formato `phantasmagoria/1` continua aceito e é necessário para as operações sem equivalente compacto. Versões 4.x usam /1. Consulte somente a seção aplicável da [referência normativa](IMPORTAR-REFERENCIA.md) para os campos, valores e exceções de cada operação.

## Links de Compra

Em obras com acervo, `asin` (texto de 10 letras ou dígitos) e `shopLinks639` (lista de URLs HTTPS públicas diretas) são opcionais em works/add, personal/edit e fixes/fix. Confira produto, edição e variante. Nunca converta productCode em ASIN. Cadastro e edição acrescentam links sem apagar os anteriores. Para substituir, use Corrigir Fichas com ID autorizado, `replace:true` e lista final completa. [Regras e exemplos](IMPORTAR-REFERENCIA.md#links-de-compra).

## LEGO e Figures

Em Outros use `format` = `LEGO` ou `Figures`, um fabricante em `authors` com `organization:true` e `stock` = `owned` ou `wishlist`. Envie `productCode` como texto oficial, preservando zeros e sinais. LEGO exige código do set e `total` inteiro positivo em peças. Figures aceita código do fabricante quando disponível e dispensa `total`. Omita ISBN, ISSN, idioma, temas e consumo, inclusive datas fictícias. Nota e favorito são opcionais. [Exemplos e correções](IMPORTAR-REFERENCIA.md#lego-e-figures).

## Cinema · estreia no Brasil

Em Filme, Curta e Documentário, inclusive filmes de anime, use em `release` a estreia comercial nos cinemas brasileiros. Para obra lançada diretamente em streaming, use a primeira disponibilidade oficial no Brasil. Confirme título original e direção. Priorize a distribuidora brasileira ou a plataforma oficial. Na falta delas, confira uma ficha específica do AdoroCinema ou uma data explicitamente atribuída ao Brasil no Wikidata. Em cadastro e correção de lançamento, `source` deve comprovar a data brasileira informada.

- O ano original ajuda a distinguir homônimos. Não use a estreia estrangeira, festival, pré-estreia, relançamento ou chegada posterior ao streaming como substituto. Uma estreia no exterior em dezembro e no Brasil em janeiro usa o ano de janeiro.
- Em `add` e `works`, envie apenas a precisão brasileira confirmada (AAAA, AAAA-MM ou AAAA-MM-DD). Sem data segura, omita `release` e use `releaseStatus` somente com anúncio brasileiro ou lançamento comprovado. Se faltar evidência para o cadastro, informe a pendência.
- Em `fix` e `fixes`, só corrija `release` quando solicitado e comprovado. Sem confirmação, preserve a ficha e informe a pendência. Em `edit` e `personal`, use a referência ou o valor já cadastrado para identificar a obra. Preserve o consumo e o histórico. Datas fictícias são exclusivas do consumo.

## Projeto

Em Exportar Acervo → Projeto, `phantasmagoria/index/2` contém os nomes das colunas em works e collections e as linhas em profiles.me e profiles.partner. Mantenha os perfis separados. É um índice de consulta privado. Não o devolva como pacote de alterações. Para conferir episódios ou o histórico use os registros detalhados disponíveis no vault. Ao responder, devolva apenas as mudanças solicitadas. Evite transcrever pesquisas, imagens e versões intermediárias.

## Episódios · 5.3

Edite as notas individuais na ficha. Preserve as médias e não replique avaliações em episódios pendentes. A nota de episódio na exportação completa é só para consulta.

## Datas de consumo · 5.0.4

Todo consumo informado deve ter data. Em add e edit (também works e personal de /1), envie o status real e o progresso conhecido. Não peça ao usuário um dia que ele não lembra. O painel completa a data automaticamente.

- Preserve datas exatas em started, finished ou records[].date (AAAA-MM-DD). Para consumo no lançamento, use o dia de lançamento confirmado.
- Se só lembra mês e ano, envie `"consumedMonth":"2024-02"`. Para só o ano, envie `"consumedYear":2024`. O painel escolhe um dia dentro do período.
- Sem período pessoal, omita esses campos. A partir de 2015, o painel usa o lançamento (um dia compatível se a precisão for parcial). Para obras anteriores ou de data desconhecida, escolhe um dia entre 2015 e 2025.
- Início, histórico anterior e disponibilidade dos episódios limitam a escolha, mesmo que exijam uma data posterior à janela padrão. Nunca use o futuro. Períodos impossíveis exigem correção.
- A data fictícia fica no Histórico como data comum editável e pode aparecer na exportação. Não invente horários, sessões ou datas de lançamento. Uma obra pendente ou uma nota isolada não gera consumo. Preserve classificações e notas das temporadas.

## Tabela /2

Uma operação por pacote. Cada linha de rows segue exatamente a ordem de columns, sem chaves repetidas. Campos comuns vão em defaults para add e fix ou em set para edit. A coluna prevalece sobre o valor comum e substitui o campo inteiro, inclusive objetos. Omita dados desconhecidos. Não use null fora das exceções documentadas.

### edit · 1 a 500 obras existentes

```json
{"schema":"phantasmagoria/2","op":"edit","owner":"me","format":"Filme","columns":["title","rating"],"rows":[["Exemplo A",4],["Exemplo B",3.5]]}
```

Use um perfil (me ou partner) e formato por lote. Identifique por ref da obra (w e 16 dígitos hexadecimais minúsculos do índice atual) ou title exato. Para distinguir edições inclua release, volume, isbn, publisher ou language. Se mudar de vault ou de dispositivo, confira a referência em um índice atualizado. Nunca adivinhe IDs. A prévia confere correspondências locais.

Altere apenas asin, shopLinks639, rating, favorite, stock, status, progress, started, finished, consumedMonth e consumedYear conforme a seção Correção pessoal da referência. Para mês ou ano em edit, inclua status e preserve o histórico. Só use overwriteRatings no nível superior com valor true e autorização para substituir notas. Uma nota isolada não declara consumo.

Para criar uma coleção com essas obras inclua group no topo. A ordem é a das linhas. Pode omitir alterações pessoais nesse caso. Informe title, summary, source HTTPS, themeMode (shared ou individual), collectionMode (serial ou independent) e themes quando compartilhados. Não transfira obras entre coleções por esse atalho.

### add · 1 a 100 obras novas

Cada linha expandida corresponde a uma entrada de works da [seção Cadastro](IMPORTAR-REFERENCIA.md#cadastro). Inclua authors e collections no topo conforme /1. Exemplo de divisão de campos comuns e variáveis para uma edição com dados parciais confirmados, usando valores ilustrativos que devem ser substituídos por dados verificados.

```json
{"schema":"phantasmagoria/2","op":"add","defaults":{"format":"Livro","owner":"me","releaseStatus":"released","stock":"wishlist"},"columns":["title","source"],"rows":[["Exemplo A","https://example.org/a"]]}
```

Na prévia, o catálogo local pode completar lacunas de edições lançadas compatíveis por ISBN e título. Confira a edição e preencha todos os dados verificáveis. Use fonte primária específica. Sinopse original breve em português brasileiro, sem spoilers. Coloque títulos alternativos confirmados ao final com o prefixo `Também conhecido como: `.

### fix · 1 a 500 correções

Em Corrigir Fichas use os IDs exatos do pedido e columns igual a `["id","source","set"]`. Cada linha equivale a um fix de /1. Use `"defaults":{"replace":true}` apenas se todas as substituições foram solicitadas. Respeite fields. Nunca use ref curta no lugar de id. Para novos dados pessoais use edit ou personal de /1.

Para uma única ficha salva, use Ações da obra ou Ações da coleção → Corrigir metadados. Dados pessoais e datas abre a edição pessoal da obra. Para vários itens use Registro Rápido → Corrigir Fichas. O formato dos pacotes permanece igual.

## Temas e diagnóstico

Para obras culturais, aplique a [taxonomia oficial](IMPORTAR-REFERENCIA.md#taxonomia-definitiva-de-temas-obrigatória-na-classificação) a ambos os formatos. Use 1 a 4 temas estruturais confirmados, em ordem alfabética, sem repetição. Curto e Longo são automáticos. Omita themes se não houver evidência. themeMode é exclusivo de coleções. Em shared classifique o arco, em individual respeite cada obra. Não agregue automaticamente antologias.

Em Diagnóstico → Resolver Seleção, confira a prévia antes de confirmar a herança compartilhada proposta. Em shared envie themes apenas na coleção. A sincronização grava esses temas em todos os volumes, substituindo classificações anteriores. Curto e Longo são automáticos por volume. Em individual cada obra conserva os próprios temas. Para divergências de conteúdo, use edição ou correção direcionada com fonte.

O rascunho local de /2 permite retomar uma prévia interrompida no Registro Rápido. Cancelar ou concluir remove o rascunho correspondente. Não compartilhe o arquivo de rascunho. Valide com `node tools/validar-importacao.cjs pacote.json caminho/main.js` da versão instalada. A prévia local verifica conflitos que o validador de formato não conhece.

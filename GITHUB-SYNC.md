# Phantasmagoria 8.0 · GitHub Sync

Edite o acervo no Obsidian ou em `sync/` na branch `main` de `leonebeavi/phantasmagoria-updates`. O painel incorpora mudanças remotas válidas e publica campos selecionados das fichas. O instalador continua usando `updates/` e `version.json` separadamente.

[Configuração](#configuração) · [Diagnóstico](#diagnóstico-e-recuperação) · [Consulta](#consulta-remota) · [Edição](#edição-remota) · [Afinidade](#preferências-e-afinidade)

## Configuração

1. Crie um [token de acesso granular no GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). Escolha **Only select repositories** e somente `phantasmagoria-updates`. Em **Repository permissions**, conceda **Contents → Read and write**. Mantenha a leitura obrigatória de metadados. Use uma data de expiração.
2. Abra **Sistema** e vá até **GitHub Sync**, após **Documentação**. Confira o repositório, cole o token e toque em **Conectar**. **Verificar Conexão** consulta o acesso sem gravar dados.
3. Toque em **Sincronizar Agora**. O painel lê a revisão remota e cria `sync/` se necessário. Para continuar sem intervenção, marque **Automática**. A instalação sozinha não publica o acervo.

**Qualquer pessoa pode consultar** catálogo, sinopses, autorias, coleções, edições, links e os dados culturais dos dois perfis, incluindo aquisição, wishlist, consumo, histórico datado, progresso, notas, favoritos, preferências e previsões. Mesmo após uma exclusão, revisões anteriores podem continuar acessíveis.

**Permanecem locais** comentários, resenhas, textos do diário, anotações livres, capas, retratos, arquivos, caminhos e URLs de imagens, preferências visuais, credenciais e cópias de recuperação. Use a sinopse apenas para texto público. O sincronizador só publica campos expressamente permitidos, inclusive dentro de objetos.

O token fica nos [segredos do Obsidian](https://docs.obsidian.md/plugins/guides/secret-storage) ou, sem esse recurso, na memória durante a sessão. Para trocar o token ou desconectar, abra **Gerenciar Acesso**. Para invalidá-lo, revogue-o no GitHub. A [permissão de escrita](https://docs.github.com/en/rest/git/refs#update-a-reference) vale para o repositório. O sincronizador restringe as gravações a `sync/`. Nunca cole o token em fichas, pacotes ou conversas.

## Operação automática

Com **Automática** ativa, o painel consulta o GitHub ao iniciar, ao retomar a atividade e a cada cinco minutos. Aguarda 15 segundos após a última alteração local para agrupar mudanças, inclusive as do Registro Rápido. Mantém a fila entre sessões, evita execuções simultâneas e espaça novas tentativas. A sincronização manual funciona mesmo com a automação desligada.

O Obsidian continua utilizável offline. O iPadOS pode suspender o aplicativo. O painel retoma a sincronização quando volta a executar com rede disponível.

Na barra superior, a nuvem com seta indica lote pendente, a bifurcação indica conflito e a nuvem riscada indica falha. Toque no ícone para abrir a ocorrência no **Diagnóstico**. Sem pendências, o ícone desaparece. Consulte a última sincronização em **Sistema → GitHub Sync**.

## Diagnóstico e recuperação

O painel compara a última base comum, o vault e a revisão remota. Uma correção de editora no GitHub e uma nova nota no vault podem entrar juntas. Se os dois lados mudarem a mesma nota de formas incompatíveis, cada um conserva sua versão até a escolha. O painel compara objetos por campo, listas como um valor único e registros de histórico por ID.

| Situação | Como agir |
| --- | --- |
| Conflito | Em **Diagnóstico → GitHub Sync**, compare a base com **Vault** e **GitHub**. Escolha por campo ou use **Tudo do vault** ou **Tudo do GitHub**. Confira a quantidade e toque em **Aplicar seleção**. |
| Prévia alterada | Confira os valores e selecione novamente. Campos sem escolha continuam pendentes. Os demais avançam se os vínculos forem válidos. |
| Ausência inesperada | Confira se o vault terminou de carregar. Revise ausências sem exclusão confirmada. No GitHub, restaure a linha ausente. |
| Conteúdo divergente da revisão Git | Na 8.0.0 e 8.0.1, atualize para 8.0.2 ou posterior e reinicie o Obsidian. Toque em **Sincronizar Agora**. Se persistir, preserve os arquivos e confira a integridade da revisão remota. |
| Acesso recusado | Confira validade e permissões do token e regras da branch. Verificar a conexão testa a leitura. A branch ainda pode recusar uma gravação. |
| Rede ou limite da API | Aguarde a reconexão ou o intervalo indicado pelo GitHub. |
| ID duplicado, vínculo inválido, arquivo incompleto ou schema incompatível | Corrija a origem ou restaure os arquivos afetados de uma revisão íntegra em **novo commit**. Preserve o histórico e as demais alterações. |
| Interrupção | Volte ao painel para retomar a recuperação. Preserve os arquivos de controle e confira o Diagnóstico. |

Quando houver um lote disponível, toque em **Recuperar** na seção GitHub Sync. Confira as fichas afetadas antes de **Desfazer lote**. A reversão local mantém o lote inteiro para preservar vínculos. A próxima troca poderá levá-la ao GitHub.

Ao retirar um registro, o painel mantém os comentários na própria ficha, fora da sequência de consumo. O painel envia fichas retiradas à lixeira do vault. Antes de retirar uma ficha ou um registro do histórico, preserva uma cópia local do lote em `phantasmagoria-sync-800-arquivo-*.json`. Na pasta de configuração do vault, os demais arquivos `phantasmagoria-sync-800-*` guardam a fila, duas revisões locais alternadas e a operação pendente. Esses arquivos podem conter conteúdo privado. Mantenha-os fora do GitHub e preserve um backup do vault. Restaurar os dados públicos não recompõe os textos privados.

## Consulta remota

Fixe o SHA do commit de `main` e leia apenas os arquivos pertinentes nessa revisão.

1. Confira `sync/manifest.json`. O schema é `phantasmagoria/sync/1`, com `minor: 1`. Um manifesto compatível sem `minor` ou com valor zero recebe esse marcador na próxima gravação, sem alterar as linhas. Cada vetor em `tables` informa a contagem de linhas de cada arquivo, incluindo exclusões. A numeração começa em zero. Contagem zero significa que o arquivo deve estar ausente.
2. Em `sync/index.json`, procure o título ou nome nas colunas `table`, `$id`, `bucket`, `title` e `format`. Abra `sync/{table}/{bucket}.json` e localize a linha pelo `$id`. Confirme perfil, mídia, volume e edição na tabela de origem. O índice é derivado e pode ficar defasado entre uma alteração externa e a próxima sincronização.
3. Use o ID encontrado para consultar as demais tabelas. **Recalcule o número do arquivo a cada tabela.** Para consultar um histórico por obra sem conhecer os IDs dos eventos, filtre os arquivos não vazios de `history_me` ou `history_partner` pela coluna `work`.

| Tabela | Chave e conteúdo |
| --- | --- |
| `works` | ID da ficha. Título, nomes alternativos, mídia, sinopse, créditos, edição, disponibilidade, lançamentos, vínculos, temas, dados de séries, jogos e colecionáveis. |
| `authors` | ID da autoria. Nome, aliases, pessoa ou organização, país, datas e dados públicos. |
| `collections` | ID da coleção. Metadados do conjunto, serialização, classificação e herança. |
| `editions` | Mesmo ID da ficha em `works`. Identidades e revisão do vínculo de edições. |
| `me`, `partner` | ID da ficha correspondente. Estado cultural de cada perfil. A ausência de linha indica ausência de dados explícitos. |
| `history_me`, `history_partner` | ID único do registro. `work` identifica a obra no mesmo perfil. |
| `preferences` | Três linhas obrigatórias com IDs `me`, `partner`, `common`. |
| `affinity_me`, `affinity_partner` | ID da obra principal. Resultados derivados para consulta. |

Se já souber o ID, pule o índice. Esta função devolve o número do arquivo.

```js
function bucket(id, table, manifest) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) % manifest.tables[table].length
}
```

Cada arquivo de dados contém `columns` e `rows`. A primeira coluna é `$id`. As demais colunas podem variar entre arquivos. Associe cada célula ao nome da coluna na mesma posição. Uma célula `null` indica ausência. Quando o valor nulo é explícito, o objeto opcional `nulls` associa o ID à lista dos nomes desses campos. Preserve essa distinção, inclusive para `false` e zero.

## Edição remota

Edite apenas as tabelas de origem. Preserve os IDs e os campos alheios à alteração. Para uma correção de título, por exemplo, localize a linha de `works` pelo ID, mude a célula `title` e grave o arquivo. O painel atualiza o índice. A identidade e os vínculos permanecem mesmo que o nome mude.

- Para **alterar um campo**, encontre a posição pelo nome em `columns`. Se faltar, acrescente o nome e uma célula `null` em cada linha antes de preencher a célula desejada. Ao substituir um nulo explícito, remova o campo correspondente de `nulls`.
- Para **criar uma ficha**, use um ID novo e permanente, como um UUID. O ID aceita de 1 a 100 caracteres ASCII entre letras, números, `_` e `-`, exceto nomes reservados de objetos JavaScript e possíveis credenciais. Calcule o arquivo, inclua a linha e atualize a contagem em `manifest.json`. Crie o arquivo se a contagem anterior era zero. Não altere o comprimento dos vetores.
- Grave os arquivos relacionados em **um único commit** com a revisão lida como pai. Preserve a árvore existente e use `force: false`. Se a branch avançar, leia os novos valores e compare-os antes de refazer a edição.
- Para **excluir**, mantenha o ID, defina a coluna `deleted` como `true`, deixe as outras células nulas e retire a entrada de `nulls`. A contagem permanece igual. Corrija também as referências dependentes. Não remova a linha ou o arquivo. Para recuperar, restaure os valores e os vínculos com o mesmo ID e remova a marca de exclusão.

### Campos e vínculos

- Toda ficha exige `title`. Obras exigem `format`. Obras e coleções usam `owner` igual a `me` ou `partner`. Para uma autoria, use `organization` para distinguir empresas. Cada item de `credits` é `{"id":"ID_DA_AUTORIA"}` ou, quando não houver ficha, `{"name":"Nome público"}`.
- Em obras, use `original`, `aliases`, `summary`, `publisher`, `language`, `edition`, `isbn`, `issn`, `total`, `durationMinutes`, `platform`, `productCode`, `asin` e `shopLinks639` conforme a mídia. Links são HTTPS públicos. Em `release`, preserve a precisão conhecida de ano, mês ou dia. Para séries, mantenha os mapas por temporada e episódio, como `seasons`, `episodeNames`, `seasonReleases320` e `episodeReleases`.
- Em `collection`, indique o ID da coleção do mesmo perfil. Use `volume` para a posição. Preserve vínculos adicionais em `memberships` com `id` e `volume`. Em jogos, `baseGame`, `relatedSeries` e os elementos de `expansions` apontam para IDs de obras.
- Na coleção, `collectionMode` distingue `serial` e `independent`. `themeMode` distingue `shared` e `individual`. Mantenha temas coerentes nos volumes compartilhados. Use até quatro dos 19 temas manuais em `themes`, sem repetições. Curto e Longo são calculados pelo painel.
- Em impressos vinculados, cada edição mantém sua linha em `works`, seu `edition700` único e seus dados de aquisição. As linhas de `editions` usam o mesmo `work700` e `rev700` em todo o grupo. Atualize a revisão do vínculo em conjunto. Apenas a ficha principal recebe `hub700`, a lista ordenada de todos os IDs de edição, inclusive o próprio. O grupo exige ao menos duas edições do mesmo formato e perfil. Mantenha a coleção e o histórico compartilhado na principal. `active700`, `used700` e as chaves de `positions700` apontam para edições do grupo.
- Em `me` e `partner`, use `owned` ou `wishlist` sem ativar ambos. Preserve `favorite`, `position`, `seasonPositions`, `checked22`, `seasonRatings230` e `episodeRatings530` conforme o caso. `rating` vai de 0.5 a 5 em passos de 0.5 para notas manuais. Médias de série e temporada podem ter valores intermediários. Os valores de `status` são `Pendente`, `Em andamento`, `Pausado`, `Abandonado` e `Concluído`.
- Cada evento tem `work`, `day`, `status` e `repeat` booleano. Para uma avaliação isolada, use `status` igual a `Avaliação`, `kind` igual a `rating` e a nota. Use datas de consumo completas, sem futuro. Em registros anteriores, `markedEpisode` e `markedOn` representam a marcação estruturada de episódio, sem enviar o título livre. Preserve a coerência entre os eventos, o progresso atual, `started` e `finished`. O sincronizador não preenche lacunas de consumo nem replica registros entre perfis.

O Registro Rápido continua aceitando [pacotes /1 e /2](IMPORTAR.md). Use a referência atual da exportação ou o ID do pedido de correção. O `$id` remoto pode ter outro formato. Mantenha exportações e pacotes fora de `sync/`.

## Preferências e afinidade

Em `preferences`, mantenha `v` igual a `1` nas três linhas, inclusive quando não houver preferências explícitas. Os perfis aceitam `favorite` e `avoided` com nomes oficiais, sem repetição ou interseção. Curto e Longo são válidos nessas listas. A linha `common` aceita `mode` igual a `auto` ou `manual` e `weights` com inteiros entre 0 e 100 para `favoriteAuthors`, `authors`, `themes` e `recent`, somando 100.

O campo opcional `traits` da obra no perfil contém oito valores na ordem ritmo, complexidade narrativa, ambiguidade, atmosfera, experimentação estética, psicologia dos personagens, intensidade gráfica e densidade filosófica. Use −1 e 1 nos extremos e 0 para desconhecido. Os interesses recentes vêm das evidências datadas e das preferências de cada perfil.

O algoritmo 6.0 agrupa edições, trata a serialização como uma amostra e exclui a própria amostra ao prever uma obra já avaliada. LEGO e Figures ficam fora do cálculo. O diário interno de aprendizado permanece local.

| Campos de afinidade | Leitura |
| --- | --- |
| `score`, `rank` | Nota prevista e valor de ordenação, de 0 a 5. |
| `base`, `components` | Base e contribuições de mídia, temas, autoria, favoritos, interesses recentes, obras próximas, contexto e características narrativas, quando disponíveis. |
| `confidence`, `samples`, `effective`, `similar` | Confiança e quantidade de evidências. |
| `risk`, `interest` | Quando disponíveis, risco de nota até 2.5 e contribuição de interesse na ordenação. |
| `profile`, `algorithm`, `engine`, `day` | Perfil, versão do algoritmo, estimador e dia local de referência. |

Para mudar uma previsão, corrija os dados de origem. Aguarde o painel recalcular as afinidades após alterações externas. A próxima sincronização válida substitui edições diretas das previsões.

## Arquitetura e limites

A integração reutiliza as fichas Markdown, a identidade das referências de exportação, os registros estruturados de histórico, a resolução de perfis e coleções, o agrupamento de edições, o preditor do painel e o Diagnóstico. O estado local guarda a base necessária à comparação. As tabelas públicas separam os dados por função e permitem consultas seletivas.

O sincronizador lê a árvore de `sync/` na revisão escolhida, reaproveita arquivos conhecidos pelo identificador Git e envia só as partes alteradas. Valida schema, contagens, duplicatas e referências antes de aplicar mudanças. A atualização da referência Git publica o conjunto em uma revisão. O vault usa recuperação local, pois uma gravação de arquivos e um commit remoto são operações separadas.

O limite é de 5 MB por arquivo e 50 MB em `sync/`. Mantenha apenas os arquivos previstos. Schemas desconhecidos exigem uma versão compatível do painel. A versão do schema de sincronização é independente da versão do plugin e dos pacotes de importação.

## Roadmap 8.x

1. **GitHub Sync · 8.0** — Sincronização bidirecional do catálogo, dos perfis e das afinidades calculadas.
2. **Motor de Tags · 8.x** — A auditoria integral do vault orientará o vocabulário canônico e a calibração retrospectiva da afinidade. As futuras tabelas usarão IDs estáveis para conceitos e vínculos, distinguindo equivalência, hierarquia opcional e associação. A integração deverá respeitar edições, serializações e modos de herança, sem multiplicar evidências pelo número de volumes, edições ou tags. A gestão terá uma aba própria, com acesso contextual pelo editor, Diagnóstico e afinidade detalhada. As estatísticas incluirão uma nuvem de frequência, afinidade e tendências. As tags ficarão ocultas nos cards.

A versão 8.0 reserva a extensão por tabelas e componentes explicitamente versionados. O vocabulário, os novos pesos e a interface semântica ficam para a segunda etapa.

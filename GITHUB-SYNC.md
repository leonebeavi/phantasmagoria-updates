# Phantasmagoria · GitHub Sync
<a name="phantasmagoria-902--github-sync"></a>

**PRIORIDADE CRÍTICA · Economia de contexto:** siga [a regra obrigatória em AGENTS.md](AGENTS.md#prioridade-crítica--economia-de-contexto). Filtre os blocos por colunas e IDs antes de exibir qualquer dado; não despeje o conteúdo integral na conversa. Preserve o JSON completo apenas no estado de trabalho para edição e validação.

Edite o acervo no Obsidian ou em `sync/` na branch `main` de `leonebeavi/phantasmagoria-updates`. O painel incorpora mudanças remotas válidas e publica campos selecionados das fichas. O instalador continua usando `updates/` e `version.json` separadamente.

[Configuração](#configuração) · [Diagnóstico](#diagnóstico-e-recuperação) · [Consulta](#consulta-remota) · [Edição](#edição-remota) · [Afinidade](#preferências-e-afinidade) · [Tags](#tags-no-github-sync--81)

## Metadados e Imagens

A conversão, a quarentena e a revisão de vínculos da 8.3.1 são locais. O Sync mantém os IDs das fichas. Imagens, cópias temporárias, identificadores de arquivos otimizados e preferências de armazenamento ficam fora do GitHub Sync. Para imagens compartilhadas pelo armazenamento do vault, trabalhe em um aparelho por vez.

O [fluxo de cadastro](IMPORTAR.md#primeiro-github-sync) prioriza o Sync para dados estruturados autorizados. No Registro Rápido, **Copiar Pedido** prepara a solicitação. Copiar não altera o repositório. **Corrigir Fichas** e o **Diagnóstico** separam no mesmo pedido as fichas com ID confirmado na última base válida e as correções que dependem de JSON local. Para um novo cadastro com alterações pendentes, ou se estiver offline ou com falhas, o pedido indica o fluxo local. Para usar o remoto, conclua a sincronização e gere outro pedido. Confira sempre a revisão de `main` antes de gravar.

Em **Sistema → Diagnóstico**, o robô copia um [pedido único](IMPORTAR.md#pedido-do-diagnóstico) com as pendências verificáveis da seleção ou da lista visível. O filtro **Imagens** limita o pedido às imagens em falta no aparelho. Um aviso com vários campos pode gerar correção de metadados e complemento local. A cópia não grava dados. Ao mudar uma ficha, use **Reverificar** antes de copiar outra vez.

O [pacote local de imagens](IMPORTAR.md#imagens-locais) usa os mesmos IDs e não precisa trazer o cadastro novamente. Um ID desconhecido aguarda a chegada da ficha. Não crie uma tabela de imagens nem registre URLs, estado de download ou caminhos em nenhum arquivo sincronizado. A versão 8.2.2 mantém o schema do Sync.

## Configuração

1. Crie um [token de acesso granular no GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens). Escolha **Only select repositories** e somente `phantasmagoria-updates`. Em **Repository permissions**, conceda **Contents → Read and write**. Mantenha a leitura obrigatória de metadados. Use uma data de expiração.
2. Abra **Sistema** e vá até **GitHub Sync**, após **Documentação**. Confira o repositório, cole o token e toque em **Conectar**. **Verificar Conexão** consulta o acesso sem gravar dados.
3. Toque em **Sincronizar Agora**. O painel lê a revisão remota e cria `sync/` se necessário. Para continuar sem intervenção, marque **Automática**. A instalação sozinha não publica o acervo.

**Qualquer pessoa pode consultar** catálogo, sinopses, autorias, vocabulário e vínculos semânticos, coleções, edições, links e os dados culturais dos dois perfis, incluindo aquisição, wishlist, consumo, histórico datado, progresso, notas, favoritos, preferências e previsões. Mesmo após uma exclusão, revisões anteriores podem continuar acessíveis.

**Permanecem locais** comentários, resenhas, textos do diário, anotações livres, capas, retratos, arquivos, caminhos e URLs de imagens, preferências visuais, credenciais e cópias de recuperação. Use a sinopse apenas para texto público. O sincronizador só publica campos expressamente permitidos, inclusive dentro de objetos.

O token fica nos [segredos do Obsidian](https://docs.obsidian.md/plugins/guides/secret-storage) ou, sem esse recurso, na memória durante a sessão. Para trocar o token ou desconectar, abra **Gerenciar Acesso**. Para invalidá-lo, revogue-o no GitHub. A [permissão de escrita](https://docs.github.com/en/rest/git/refs#update-a-reference) vale para o repositório. O sincronizador restringe as gravações a `sync/`. Nunca cole o token em fichas, pacotes ou conversas.

## Curadoria Inteligente (9.0)

Em Sistema → Preferências → Início → Comprar o modo Inteligente é uma preferência global; o coração inclui o perfil dela. O preço máximo opcional é um filtro local, aplicado às oportunidades motivadas por preço, sem editar o lote recebido. Desde 9.0.3, o cliente oculta ofertas de domínios não aprovados e remove duplicatas do link permanente no menu, sem editar a ficha. O Flick compara o link padrão antes de publicar alternativas. O Flick publica diariamente `curation/daily.json` na mesma branch e repositório. O cliente lê o blob da mesma árvore Git conferida, verifica tamanho/hash/schema e guarda localmente a última seleção válida. Os arquivos ficam fora de `sync/`, não participam das fusões, não alteram fichas, e são ignorados por versões anteriores. A ausência ou expiração do lote (36h) usa o Comprar anterior; resultados vazios válidos são respeitados. Consulte [CURADORIA.md](CURADORIA.md) para o protocolo de leitura/escrita externo.

## Operação automática

Com **Automática** ativa, o painel consulta o GitHub ao iniciar, ao retomar a atividade e a cada cinco minutos. Aguarda 15 segundos após a última alteração local para agrupar mudanças, inclusive as do Registro Rápido. Mantém a fila entre sessões, evita execuções simultâneas e espaça novas tentativas. A sincronização manual funciona mesmo com a automação desligada.

A partir da 9.3.0, alternar entre janelas preserva a espera após uma falha. Uma disputa pela revisão começa com 2,5 segundos e dobra até 5 minutos. Erros de integridade, formato ou duplicação aguardam de 5 a 15 minutos. Falhas de autenticação aguardam 15 minutos. O limite informado pelo GitHub tem prioridade se for maior. Ao recuperar a conexão, apenas a espera por erro de rede é antecipada. **Sincronizar Agora** continua disponível.

O Obsidian continua utilizável offline. O iPadOS pode suspender o aplicativo. O painel retoma a sincronização quando volta a executar com rede disponível.

Na barra superior, a nuvem com seta indica lote pendente, a bifurcação indica conflito e a nuvem riscada indica falha. Toque no ícone para abrir a ocorrência no **Diagnóstico**. Sem pendências, o ícone desaparece. Consulte a última sincronização em **Sistema → GitHub Sync**.

## Diagnóstico e recuperação

Para falhas do assistente, registre mensagem sem dados privados, etapa, versão e SHA. Isole os registros e arquivos afetados. Diferencie autenticação ou permissão, rede, indisponibilidade, limite de requisições, revisão concorrente, schema, valor inválido, referência ausente, duplicata, divergência local/remota e defeito do plugin. Respeite o intervalo indicado pelo serviço. Consulte apenas o trecho correspondente do núcleo vigente. Em resposta perdida, confira primeiro a [publicação](#validação-e-publicação). Preserve o trabalho válido. Correções retroativas exigem autorização, prévia, seleção e possibilidade de desfazer.

1. Registre a mensagem exata, a versão instalada e a revisão de `main`. Separe uma recusa de acesso, uma divergência de dados e um erro de execução. A tabela abaixo indica a próxima ação em cada caso.
2. Para um erro de dados, confira o manifesto e os blocos indicados na mesma revisão, conforme a [consulta remota](#consulta-remota). Para validar o conjunto de `sync/`, use a auditoria abaixo. Uma consulta à situação de um item dispensa essa auditoria.
3. Se os dados forem válidos e houver indício de defeito do painel, confira a versão do [núcleo](core/manifest.json) e examine o trecho responsável em [main.js](core/main.js). Uma instalação antiga pode exigir a consulta à revisão correspondente. Reserve a cadeia de pacotes para problemas do instalador.
4. Se a mesma verificação falhar sem mudança de entrada, identifique o arquivo, o campo ou a permissão que falta. Retome após corrigir a causa, mudar a revisão ou cumprir o intervalo indicado pelo GitHub. Evite repetir a consulta inteira.

**Sincronizar Agora** oferece uma prévia quando um ID local novo corresponde a um livro no GitHub pelo ISBN válido, perfil, formato, título, editora, edição, volume e créditos compatíveis. Se a autoria também mudou de ID, a prévia agrupa os vínculos. Confira a direção local → GitHub. **Confirmar** preserva os IDs remotos e segue com a comparação por campo. **Voltar** mantém as alterações pendentes. Em **Recuperar**, confira o lote inteiro antes de desfazê-lo. A reversão pode trazer a divergência de volta.

A rotina automática aguarda revisão. Se o acervo ou a revisão mudar durante a prévia, faça outra conferência. A troca de token continua em **Gerenciar Acesso**. A verificação da conexão não resolve vínculos. Teste com `node tools/testar-823-vinculos.cjs core/main.js`.

O painel compara a última base comum, o vault e a revisão remota. Uma correção de editora no GitHub e uma nova nota no vault podem entrar juntas. Se os dois lados mudarem a mesma nota de formas incompatíveis, cada um conserva sua versão até a escolha. O painel compara objetos por campo, listas como um valor único e registros de histórico por ID.

| Situação | Como agir |
| --- | --- |
| Conflito | Em **Diagnóstico → GitHub Sync**, compare a base com **Vault** e **GitHub**. Escolha por campo ou use **Tudo do vault** ou **Tudo do GitHub**. Confira a quantidade e toque em **Aplicar seleção**. |
| Prévia alterada | Confira os valores e selecione novamente. Campos sem escolha continuam pendentes. Os demais avançam se os vínculos forem válidos. |
| Ausência inesperada | Confira se o vault terminou de carregar. Revise ausências sem exclusão confirmada. Se a perda for confirmada, revise o ID, os vínculos e a última revisão íntegra antes de autorizar a restauração. |
| Conteúdo divergente da revisão Git | Na 8.0.0 e 8.0.1, atualize para 8.0.2 ou posterior e reinicie o Obsidian. Toque em **Sincronizar Agora**. Se persistir, preserve os arquivos e confira a integridade da revisão remota. |
| Acesso recusado | Confira validade e permissões do token e regras da branch. Verificar a conexão testa a leitura. A branch ainda pode recusar uma gravação. |
| Rede ou limite da API | Aguarde a reconexão ou o intervalo indicado pelo GitHub. |
| ID duplicado, vínculo inválido, arquivo incompleto ou schema incompatível | Confirme a compatibilidade do schema e identifique o campo ou vínculo afetado. Com a correção autorizada, restaure só os valores necessários em **novo commit**. Preserve o histórico e as demais alterações. |
| Interrupção | Volte ao painel para retomar a recuperação. Preserve os arquivos de controle e confira o Diagnóstico. |

Quando houver um lote disponível, toque em **Recuperar** na seção GitHub Sync. Confira as fichas afetadas antes de **Desfazer lote**. A reversão local mantém o lote inteiro para preservar vínculos. A próxima troca poderá levá-la ao GitHub.

Ao retirar um registro, o painel mantém os comentários na própria ficha, fora da sequência de consumo. O painel envia fichas retiradas à lixeira do vault. Antes de retirar uma ficha ou um registro do histórico, preserva uma cópia local do lote em `phantasmagoria-sync-800-arquivo-*.json`. Na pasta de configuração do vault, os demais arquivos `phantasmagoria-sync-800-*` guardam a fila, duas revisões locais alternadas e a operação pendente. Esses arquivos podem conter conteúdo privado. Mantenha-os fora do GitHub e preserve um backup do vault. Restaurar os dados públicos não recompõe os textos privados.

### Auditoria local de integridade

Use a raiz de uma cópia de trabalho com Node.js 18 ou posterior, Git, `core/main.js`, `tools/auditar-sync.cjs` e os arquivos do escopo selecionado. A verificação é local e dispensa token.

| Situação | Comando |
| --- | --- |
| Conferir `sync/` contra a revisão atual | `node tools/auditar-sync.cjs --somente-sync --revisao HEAD` |
| Conferir também `curation/` na mesma revisão | `node tools/auditar-sync.cjs --revisao HEAD` |
| Validar alterações locais antes do commit | `node tools/auditar-sync.cjs` ou `node tools/auditar-sync.cjs --somente-sync` |

Use `HEAD` se ele corresponder à revisão que você fixou. Para testar o verificador com dados sintéticos, rode `node tools/testar-auditoria-sync.cjs`.

## Consulta remota

Fixe o SHA do commit de `main` e leia apenas os arquivos pertinentes nessa revisão.

1. Confira `sync/manifest.json`. O schema é `phantasmagoria/sync/1`, com `minor: 1` ou `minor: 2` ao habilitar a tabela de conceitos. Um manifesto compatível sem `minor` ou com valor zero recebe o marcador compatível na próxima gravação, sem alterar as linhas. Cada vetor em `tables` informa a contagem de linhas de cada arquivo, incluindo exclusões. A numeração começa em zero. Contagem zero significa que o arquivo deve estar ausente.
2. Em `sync/index.json`, procure o título ou nome nas colunas `table`, `$id`, `bucket`, `title` e `format`. Abra `sync/{table}/{bucket}.json` e localize a linha pelo `$id`. Confirme perfil, mídia, volume e edição na tabela de origem. O índice é derivado e pode ficar defasado entre uma alteração externa e a próxima sincronização. Sem ID, consulte esse índice e confirme eventuais ausências nos blocos pertinentes, inclusive por aliases e vínculos, antes de criar uma ficha. Falha de leitura ou evidência inconclusiva não comprova ausência.
3. Use o ID encontrado para consultar as demais tabelas. **Recalcule o número do arquivo a cada tabela.** Para consultar um histórico por obra sem conhecer os IDs dos eventos, filtre os arquivos não vazios de `history_me` ou `history_partner` pela coluna `work`.

| Tabela | Chave e conteúdo |
| --- | --- |
| `works` | ID da ficha. Título, nomes alternativos, mídia, sinopse, créditos, edição, disponibilidade, lançamentos, vínculos, temas, dados de séries, jogos e colecionáveis. |
| `concepts` | ID de uma tag, nome canônico, definição, sinônimos e relações. Disponível na revisão 2. |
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

Antes de gravar novas obras ou coleções elegíveis, aplique a [curadoria de temas e tags](#curadoria-de-temas-e-tags). Em fichas existentes, faça a revisão quando a classificação fizer parte do pedido.

Edite apenas as tabelas de origem. Preserve os IDs e os campos alheios à alteração. Para uma correção de título, por exemplo, localize a linha de `works` pelo ID, mude a célula `title` e grave o arquivo. O painel atualiza o índice. A identidade e os vínculos permanecem mesmo que o nome mude.

- Para **alterar um campo**, encontre a posição pelo nome em `columns`. Se faltar, acrescente o nome e uma célula `null` em cada linha antes de preencher a célula desejada. Ao substituir um nulo explícito, remova o campo correspondente de `nulls`.
- Para **criar uma ficha**, use um ID novo e permanente, como um UUID. O ID aceita de 1 a 100 caracteres ASCII entre letras, números, `_` e `-`, exceto nomes reservados de objetos JavaScript e possíveis credenciais. Calcule o arquivo, inclua a linha e atualize a contagem em `manifest.json`. Crie o arquivo se a contagem anterior era zero. Não altere o comprimento dos vetores.
- Para gravar, siga obrigatoriamente a [validação e publicação](#validação-e-publicação).
- Para **excluir**, mantenha o ID, defina a coluna `deleted` como `true`, deixe as outras células nulas e retire a entrada de `nulls`. A contagem permanece igual. Corrija também as referências dependentes. Não remova a linha ou o arquivo. Para recuperar, restaure os valores e os vínculos com o mesmo ID e remova a marca de exclusão.

### Curadoria de temas e tags

A classificação faz parte do cadastro pelo assistente. Reserve a pesquisa para as obras do pedido. Uma sincronização automática entre aparelhos transporta os campos existentes. A validação de formato e vínculos, sozinha, não avalia o conteúdo da obra. Pesquise cada obra ou coleção elegível antes de gravar, inclusive em importações. Não conclua a curadoria sem pesquisa. Ignore nota, afinidade e intenção de compra ao classificar. Não generalize por autor, gênero ou franquia.

1. **Identidade e evidência.** Confirme mídia, autoria, edição, volume e arco em fontes específicas. Identifique o que estrutura a obra, independentemente de notas, afinidade e interesse de compra. Uma palavra na sinopse, uma categoria da loja ou o nome do autor, isoladamente, não justificam a classificação.
2. **Temas.** Aplique a [taxonomia oficial](IMPORTAR-REFERENCIA.md#taxonomia-definitiva-de-temas-obrigatória-na-classificação). Em `themes`, use de um a quatro dos 19 temas com evidência estrutural, preferencialmente dois ou três, em ordem alfabética, sem duplicatas. Curto e Longo são automáticos. Para LEGO e Figures, omita temas conforme as regras de colecionáveis. Quando a evidência for insuficiente, omita o campo no novo cadastro e registre a pendência na resposta.
3. **Tags.** Consulte o vocabulário de `concepts` da revisão uma vez por lote. Compare definições, nomes, aliases, relações, hierarquias e redirecionamentos antes de decidir os [vínculos diretos](#tags-no-github-sync--81). Reutilize IDs canônicos. Separe equivalência, hierarquia e associação. Não duplique conceitos nem reproduza temas como tags. Consulte [Descoberta por tags](#descoberta-por-tags) e os [critérios de consolidação](#relevância-e-consolidação). Use apenas conceitos relevantes e sustentados, sem cota mínima. Se faltar um conceito e não houver autorização para criá-lo, informe a proposta.
4. **Herança e escopo.** Confira `themeMode` da coleção e `semanticMode` separadamente. Em `shared`, classifique o arco na coleção e confira o resultado nos volumes. Em `individual`, avalie cada obra. Confira edições vinculadas e diferenças por temporada ou episódio. Grave somente vínculos diretos em `semanticIds` e `semanticParts`. Não copie tags herdadas para os volumes. Preserve listas explícitas, exceções e escolhas manuais. Alterações que afetem fichas existentes fora do pedido exigem autorização própria. Não uniformize antologias ou coleções editoriais.
5. **Conferência.** Antes do commit, confira cada ID, perfil, campos autorizados, referências e classificação efetiva. Inclua no mesmo commit os novos conceitos autorizados e os vínculos que dependem deles. Depois, confira os campos na revisão gravada. Informe lacunas reais e diferencie uma classificação herdada ou sem tags pertinentes de uma obra que ainda exige pesquisa. Uma ficha gravada com pendências continua pendente de curadoria.

Para pedidos restritos a consumo, avaliação, aquisição, progresso ou outro campo isolado, preserve temas, tags e herança. Não reclassifique retroativamente o acervo durante uma sincronização.

### Descoberta por tags

Na 9.4.1, o painel identifica a dimensão pelo ID do conceito e usa nomes e sinônimos como alternativa. O filtro é local. Preserve os IDs e mantenha o esquema de `concepts` sem campos de dimensão. Ao revisar o vocabulário do filtro, confira tanto o editor quanto a lista de tags com `node tools/testar-940-descoberta.cjs`.

Desde a versão 9.4.0, procure diferenças que possam orientar a descoberta ou a escolha entre obras de temas semelhantes. Combine a apresentação da editora, do estúdio ou do fabricante com fontes críticas específicas quando o atributo for interpretativo. Busque subgênero, tropo, relações, ambientação, atmosfera, experiência narrativa, conteúdo, público editorial e mecânicas de jogo. Use só as dimensões pertinentes. Preserve os 19 temas e reserve os demais descritores para tags.

- Não deduza intenção de compra, classificação ou rejeição a partir da nota. Uma característica pode atrair uma pessoa e afastar outra. Não use selos promocionais, elogios, preço ou popularidade como tags.
- Evite spoilers, relações passageiras, sinônimos repetidos e inferências de gênero editorial só pela idade dos personagens. Exija base própria para termos como Romantasia. A mera combinação de Fantasia e Romance não basta.
- Registre nomes de descoberta alternativos como aliases apenas para equivalências. Uma preferência por subgênero não implica a mesma preferência por toda a categoria. A dimensão do filtro é uma projeção de interface e não deve ser enviada em `concepts`.
- Para uma coleção compartilhada, avalie o arco. Nos demais casos confira volume, versão, temporada e episódio. Uma novidade de um volume ou temporada não se propaga ao restante. Preserve a edição principal, os dois perfis e os vínculos existentes fora do escopo. LEGO e Figures ficam fora da classificação narrativa.
- A afinidade automática é recalculada pelo painel. Não grave pontuações derivadas nem use pesos fixos por dimensão. Para desfazer uma revisão isolada do catálogo, restaure somente seu delta, verificando conflitos e o uso posterior de conceitos novos antes de removê-los.

#### Relevância e consolidação

Antes de gravar, pergunte se a característica ajuda a escolher entre obras de temas parecidos, se organiza a obra e se pode ser reconhecida em outras obras com o mesmo critério. Exija evidência específica e uma resposta clara às três perguntas. Não há meta de tags por obra, por dimensão ou por acervo. Uma ocorrência pode justificar um conceito útil. A frequência sozinha não decide.

1. Consulte os nomes, definições, sinônimos e redirecionamentos de `concepts`. Resolva `mergedInto` até o ID ativo e descarte registros com `deleted`. Reutilize o destino canônico e elimine repetições na mesma lista. Antes de propor um conceito novo, explique qual busca o atual deixa de atender.
2. Agrupe variações que atendem à mesma busca. Neste catálogo, **Romance Sáfico** reúne também Yuri e Girls’ Love. **Romance entre Homens** reúne Boys’ Love e BL. Preserve os termos editoriais como nomes de busca e use um único vínculo. Não deduza um romance da identidade de alguém. Representação, desejo e gênero editorial exigem evidência própria.
3. Para práticas, história e dilemas da profissão, use **Medicina**. Casos Clínicos e Cirurgia não exigem tags paralelas. Um hospital, uma doença ou uma cirurgia incidental não bastam. Se o medo provocado pela intervenção médica estrutura o horror, avalie **Horror Médico** pelo subgênero. Não acrescente Medicina automaticamente.
4. Evite inventariar objetos, locais, efeitos gráficos, composição de duplas e ações pontuais. Não recrie Castelo, Cor Expressiva, Cor Seletiva ou Dupla de Investigadores sob outros nomes. Se o cenário impede a saída ou o socorro e isso rege a trama, avalie **Isolamento**. Se o enigma conduz uma investigação criminal, use **Investigação Criminal**. Omita o detalhe quando o eixo mais amplo não estiver comprovado.
5. Uma associação não torna os conceitos sinônimos. Não replique uma tag genérica para cada subtipo nem transfira um termo específico para todos os usos de uma categoria ampla. Só adicione aliases equivalentes para fins de busca. Se uma troca vale apenas para as obras atuais, reclassifique os vínculos autorizados sem declarar equivalência geral.
6. Confira a edição principal, a composição da coleção e a origem efetiva da tag. Em uma sequência, classifique o arco sem copiar a união dos volumes. Preserve as diferenças nas obras independentes e as exceções por parte. Confira que o resultado aparece no escopo correto, inclusive quando a composição é automática.

Para corrigir o acervo existente, apresente a prévia por conceito, o destino e o impacto em cada perfil. Respeite a seleção. Preserve os IDs de origem, marque as fusões com `mergedInto` e as retiradas com `deleted`, remova autorreferências e confira os vínculos antes e depois. Para desfazer, restaure só os campos alterados que não receberam outra edição e resolva conflitos com a pessoa responsável. Não altere as afinidades calculadas.

### Campos e vínculos

- **Coleções desde a 9.8.0.** Nas tabelas pessoais `me` e `partner`, o campo opcional `status` da coleção aceita somente `Abandonado`. Ao retomar, remova esse campo do perfil correto. Os demais estados são derivados dos volumes. Preserve as datas e os eventos existentes. Não adicione o estado ao registro compartilhado em `collections`. Atualize todos os clientes antes de enviar esse campo, pois validadores anteriores podem recusá-lo.
- Toda ficha exige `title`. Obras exigem `format`. Obras e coleções usam `owner` igual a `me` ou `partner`. Para uma autoria, use `organization` para distinguir empresas. Cada item de `credits` é `{"id":"ID_DA_AUTORIA"}` ou, quando não houver ficha, `{"name":"Nome público"}`.
- Em obras, use `original`, `aliases`, `summary`, `publisher`, `language`, `edition`, `isbn`, `issn`, `total`, `durationMinutes`, `platform`, `productCode`, `asin` e `shopLinks639` conforme a mídia. Links são HTTPS públicos. Em `release`, preserve a precisão conhecida de ano, mês ou dia. Para séries, mantenha os mapas por temporada e episódio, como `seasons`, `episodeNames`, `seasonReleases320` e `episodeReleases`.
- Desde a 9.7.1, após a mescla de uma sincronização, uma obra com `releaseStatus: announced` e data cadastrada já alcançada passa para `released`. Datas precisas vencem no próprio dia; datas de ano ou mês só vencem após o intervalo. Um adiamento é respeitado antes dessa normalização. Sem data válida, a obra permanece anunciada. A transição não consulta nem modifica disponibilidade, preços, histórico ou os coletores de lançamentos; a próxima sincronização automática publica a alteração.
- Em `collection`, indique o ID da coleção do mesmo perfil. Use `volume` para a posição. Preserve vínculos adicionais em `memberships` com `id` e `volume`. Em jogos, `baseGame`, `relatedSeries` e os elementos de `expansions` apontam para IDs de obras.
- Na coleção, `collectionMode` distingue `serial` e `independent`. `themeMode` distingue `shared` e `individual`. Mantenha temas coerentes nos volumes compartilhados. Use até quatro dos 19 temas manuais em `themes`, sem repetições. Curto e Longo são calculados pelo painel.
- Em impressos vinculados, cada edição mantém sua linha em `works`, seu `edition700` único e seus dados de aquisição. As linhas de `editions` usam o mesmo `work700` e `rev700` em todo o grupo. Atualize a revisão do vínculo em conjunto. Apenas a ficha principal recebe `hub700`, a lista ordenada de todos os IDs de edição, inclusive o próprio. O grupo exige ao menos duas edições do mesmo formato e perfil. Mantenha a coleção e o histórico compartilhado na principal. `active700`, `used700` e as chaves de `positions700` apontam para edições do grupo.
- Em `me` e `partner`, use `owned` ou `wishlist` sem ativar ambos. Preserve `favorite`, `position`, `seasonPositions`, `checked22`, `seasonRatings230` e `episodeRatings530` conforme o caso. `rating` vai de 0.5 a 5 em passos de 0.5 para notas manuais. Médias de série e temporada podem ter valores intermediários. Os valores de `status` são `Pendente`, `Em andamento`, `Pausado`, `Abandonado` e `Concluído`.

### Eventos e progresso

- Preserve pausas, abandonos, revisitas, avaliações, favoritos e histórico de cada perfil. Não propague notas entre obras, temporadas ou episódios. Não invente episódios assistidos. Aplique as [convenções de datas](IMPORTAR.md#datas-de-consumo--504).
- Use status, formatos e unidades do schema vigente. Em campos de unidade, use por exemplo `Páginas`, nunca a abreviação de tela `pág`. Confira progresso, total, histórico, `started`, `finished` e `date`. Em jogos, mantenha a conclusão da campanha em `finished`, a última atividade em `date` e a platina em evento próprio, preservando IDs `platina-`.
- Todo evento novo deve ter `work`, `day`, `time` (`HH:MM` válido), `status` e `repeat` booleano. Para uma avaliação isolada, use `status` igual a `Avaliação`, `kind` igual a `rating` e a nota. Use datas de consumo completas, sem futuro. Em registros anteriores, `markedEpisode` e `markedOn` representam a marcação estruturada de episódio, sem enviar o título livre. Preserve a coerência entre os eventos, o progresso atual, `started` e `finished`. O sincronizador não preenche lacunas de consumo nem replica registros entre perfis.
- **Histórico de avaliações:** `rating` no estado do perfil e `kind:"rating"` no histórico são independentes. Quando o pedido registra consumo datado e nota na mesma operação, grave ambos e mantenha o evento de consumo separado do de avaliação, usando a data indicada (ou a mesma data de conclusão escolhida conforme a convenção do consumo quando a nota é atribuída àquela leitura). Exemplo fictício: `{"$id":"ID_EVENTO_NOVO","work":"ID_DA_OBRA","day":"2020-05-10","time":"18:01","status":"Avaliação","kind":"rating","rating":4,"repeat":false}`. Use ID permanente e coluna `$id`; acrescente a linha ao bucket do evento, atualize o manifesto e preserve as demais linhas. Confira o perfil, obra principal/edição e escopo (obra, temporada ou episódio). Não duplique evento equivalente na mesma data e escopo. Uma avaliação isolada só cria evento de avaliação, nunca consumo. Não invente data de uma avaliação anterior nem transforme automaticamente notas antigas em eventos; apresente prévia e aguarde autorização para sanar lacunas retroativas. Preserve eventos legítimos anteriores. Antes e depois do commit, confira conjuntamente estado, consumo (quando pedido), evento de avaliação e manifesto. Todo evento novo deve ter `time` válido em `HH:MM`. Preserve o horário conhecido; para consumo histórico sem hora, use `18:00` como convenção autorizada. A avaliação associada ocorre no mesmo dia, um minuto após o consumo (normalmente `18:01`; limite `23:59`), inclusive em conclusão, episódio, temporada ou abandono. Uma nota realmente posterior conserva sua data e hora; avaliação isolada sem hora usa `18:01` e não cria consumo. Não invente sessões. O Sync aceita ler registros legados sem hora apenas para normalizá-los antes da gravação; a validação de escrita rejeita horário ausente ou inválido. Horários conhecidos são preservados. O Diagnóstico permite revisão e desfazer a correção local. Não transfira perfis. Verifique `time` de todos os eventos modificados.

O Registro Rápido continua aceitando [pacotes /1 e /2](IMPORTAR.md). O campo `ref` do `edit` local também aceita o ID permanente desde a 8.2.1. Use o ID de correção somente em `fixes` e o da ficha em `assets`. Mantenha exportações e pacotes fora de `sync/`.

### Validação e publicação

1. **Antes de escrever no remoto**, compare a proposta com a revisão fixada. Confirme autorização, perfil e [identidade da ficha](IMPORTAR.md#pesquisa-da-ficha). Preserve as demais linhas, tabelas e campos. Recuse duplicatas, ajustes manuais de afinidades derivadas e dados privados. Nunca grave em `sync/` fichas privadas, diário, comentários, resenhas, anotações, credenciais, exportações, imagens, endereços ou referências de imagens.
2. **Valide o lote** contra o schema e o núcleo da revisão. Confira tipos, valores permitidos, unidades, datas, horários, unicidade e permanência dos IDs, referências, distribuição nos blocos, alinhamento de `columns`, `rows` e `nulls`, contagens do manifesto, autoria, edições, coleções, eventos e classificação direta e herdada. Confira o efeito nos dois perfis sem transferir dados.
3. **Execute a [auditoria oficial](#auditoria-local-de-integridade)** antes do commit quando houver ambiente e arquivos do escopo. Use `--somente-sync` sem `--revisao` para incluir as mudanças locais. Se indisponível, confira os campos alterados contra o schema e os validadores vigentes do núcleo e informe a limitação. Não publique o lote se a integridade não estiver garantida. Um aviso de regeneração do índice derivado, isoladamente, não indica corrupção na origem.
4. **Publique uma vez.** Preserve a árvore existente. Grave todos os arquivos relacionados em um único commit com a revisão lida como pai e `force: false`. Se `main` avançar, compare as mudanças, preserve o trabalho de outros chats, aparelhos e automações, reconcilie sobre a nova base e revalide o que foi afetado. Se a resposta falhar, procure o commit e seus efeitos em `main` antes de qualquer nova tentativa.
5. **Confira a gravação.** Confirme o SHA e sua presença em `main`. Releia na revisão publicada as linhas e contagens afetadas. Compare IDs, valores, perfis, referências, classificação efetiva, progresso e histórico com o pedido. Em checkout correspondente, repita a auditoria somente do Sync com `--somente-sync --revisao HEAD`.
6. **Responda brevemente** com alterações, SHA, verificações efetivamente executadas e pendências com motivo. Separe publicação no GitHub, validação estrutural e recebimento no Obsidian. Só confirme chegada com evidência do aparelho.

## Preferências e afinidade

Em `preferences`, mantenha `v` igual a `1` nas três linhas, inclusive quando não houver preferências explícitas. Os perfis aceitam `favorite` e `avoided` com nomes oficiais, sem repetição ou interseção. Curto e Longo são válidos nessas listas. A linha `common` aceita `mode` igual a `auto` ou `manual` e `weights` com inteiros entre 0 e 100 para `favoriteAuthors`, `authors`, `themes` e `recent`, somando 100.

Na versão 8.1.5, **Influência das Tags** no modo Manual é uma intensidade local. Mantenha apenas os quatro pesos em `common.weights`. O resultado derivado acompanha a sincronização. Quando existe contribuição, `algorithm` identifica a família `8.1` e `components.semantic810` traz o ajuste em estrelas. Os pares de previsões do Diagnóstico Preditivo permanecem locais. Para obter resultados idênticos em vários aparelhos, use a mesma intensidade manual.

O campo legado `traits` da obra no perfil é aceito e preservado apenas para retrocompatibilidade (oito valores −1, 0 ou 1). Desde a 9.6.6, não deve ser preenchido em novos cadastros e não influencia nenhuma previsão. Os interesses recentes vêm das evidências datadas e das preferências de cada perfil.

O algoritmo 6.0 agrupa edições, trata a serialização como uma amostra e exclui a própria amostra ao prever uma obra já avaliada. LEGO e Figures ficam fora do cálculo. O diário interno de aprendizado permanece local.

| Campos de afinidade | Leitura |
| --- | --- |
| `score`, `rank` | Nota prevista e valor de ordenação, de 0 a 5. |
| `base`, `components` | Base e contribuições de mídia, temas, autoria, favoritos, interesses recentes, obras próximas, contexto e tags quando disponíveis. |
| `confidence`, `samples`, `effective`, `similar` | Confiança e quantidade de evidências. |
| `risk`, `interest` | Quando disponíveis, risco de nota até 2.5 e contribuição de interesse na ordenação. |
| `profile`, `algorithm`, `engine`, `day` | Perfil, versão do algoritmo, estimador e dia local de referência. |

Para mudar uma previsão, corrija os dados de origem. Aguarde o painel recalcular as afinidades após alterações externas. A próxima sincronização válida substitui edições diretas das previsões.

## Auditoria de integração · 8.2.1

| Área | Comportamento verificado |
|---|---|
| Exportar Acervo | Projeto, JSON completo e TXT usam uma mesma leitura local. Mudanças durante a leitura provocam nova tentativa ou cancelamento. A janela indica pendências, falha e conflitos. Para incluir uma alteração externa, sincronize antes de abrir. |
| Registro Rápido e Diagnóstico | O pedido remoto exige conexão configurada e base conferida. A confirmação rápida confere fichas recém-chegadas mesmo com índice local atrasado. As operações de ordem, exclusão e substituição conservam a prévia local. |
| Autorias e lançamentos | Consultas de autoria ficam ligadas à revisão dos dados pesquisados. Mudanças de identidade ou datas invalidam sugestões antigas. As consultas de lançamentos consideram aliases e travas de temporadas e episódios. Conserve a precisão conhecida e revise divergências na prévia. |
| Perfis, histórico e conflitos | Se dois valores válidos juntos produzirem aquisição incompatível, conclusão anterior ao início ou cronologia impossível de autoria, o Diagnóstico agrupa só os campos vinculados. Outros campos seguem a mescla normal. |
| Fichas, coleções, edições e imagens | A leitura verificada cobre o atraso do índice após gravações remotas. O diário local das novas exclusões pelo importador guarda os IDs para o Desfazer, inclusive após reinício. A recuperação recusa colisões. Imagens, textos livres e credenciais permanecem locais. |
| Tags, estatísticas e afinidade | A exportação diferencia vínculos efetivos e declarados. A sincronização conserva o cálculo oficial, as regras de herança e a separação por perfil. A atualização mantém pesos e visualizações. |
| Atualizar Catálogo | Atualiza o índice auxiliar de editoras por ISBN. A consulta pode ser cancelada e não publica dados das fichas. O acervo usa Sincronizar Agora ou Automática. |
| Backup e Recuperação | A cópia do sistema cobre plugins e estilo. O Sync, o importador e a atualização de versão conservam recuperações separadas. Para reverter um lote remoto use GitHub Sync → Recuperar. Para reverter uma importação use o Desfazer correspondente. |

### Verificação reproduzível

Para testar mudanças gerais no sincronizador, execute `node tools/testar-grupo.cjs sync`. Se o pedido do Diagnóstico ou a importação de imagens também mudou, use `node tools/testar-grupo.cjs sync imagens` numa única execução. Para uma investigação pontual, escolha apenas o teste relevante abaixo.

Use Node, Git local, [core/](core/) e os [testes em tools/](tools/README.md) na mesma revisão. O servidor Git e os vaults de teste ficam em memória. Não é preciso fornecer token. Rode `node tools/testar-821-integracao.cjs core/main.js` e repita com `testar-821-datas.cjs`, `testar-821-exportar.cjs` e `testar-821-rapido.cjs`. Para os testes de interface e do Registro Rápido, use Playwright e defina `CHROME` com o caminho do executável do Chromium. Para testar toque e desktop, execute `node tools/testar-821-interface.cjs core/main.js core/phantasmagoria.css`. A simulação de toque não cobre a suspensão real do iPadOS.

Confira os IDs e a prévia offline do pedido do Diagnóstico com `node tools/testar-822-pedido.cjs core/main.js`. Para a interface, com Playwright e Chromium, use `node tools/testar-822-diagnostico.cjs core/main.js core/phantasmagoria.css`. O teste simula a área de transferência, inclusive quando a escrita é bloqueada.

## Arquitetura e limites

A integração reutiliza as fichas Markdown, a identidade das referências de exportação, os registros estruturados de histórico, a resolução de perfis e coleções, o agrupamento de edições, o preditor do painel e o Diagnóstico. O estado local guarda a base necessária à comparação. As tabelas públicas separam os dados por função e permitem consultas seletivas.

O sincronizador lê a árvore de `sync/` na revisão escolhida, reaproveita arquivos conhecidos pelo identificador Git e envia só as partes alteradas. Valida schema, contagens, duplicatas e referências antes de aplicar mudanças. A atualização da referência Git publica o conjunto em uma revisão. O vault usa recuperação local, pois uma gravação de arquivos e um commit remoto são operações separadas.

O limite é de 5 MB por arquivo e 50 MB em `sync/`. Mantenha apenas os arquivos previstos. Schemas desconhecidos exigem uma versão compatível do painel. A versão do schema de sincronização é independente da versão do plugin e dos pacotes de importação.

## Tags no GitHub Sync · 8.1

Sem vocabulário, a sincronização continua a publicar o formato 8.0.2. Ao sincronizar as primeiras tags, o painel grava em uma revisão o manifesto de `phantasmagoria/sync/1` com `minor: 2`, a tabela `concepts`, os vínculos e os dados derivados. Atualize os outros aparelhos antes dessa primeira sincronização. Clientes 8.0.x recusam a nova estrutura para proteger os vínculos. Desfazer depois do envio conserva as marcas de exclusão na revisão 2.

- Localize a tag em `sync/index.json` pela tabela `concepts`. Aplique a mesma função de distribuição às quatro partes de `sync/concepts/`. O registro contém `$id`, `name`, `definition` e, quando necessários, `aliases`, `parents`, `related` e `mergedInto`. As relações associam o ID de destino a uma justificativa. Uma hierarquia não pode conter ciclos. Associações mútuas são permitidas.
- Consulte o vocabulário e os sinônimos antes de propor outro conceito. Renomeie preservando o ID. Na fusão, conserve o registro de origem e use `mergedInto` para redirecioná-lo. Siga o destino até o ID canônico antes de contar ocorrências. Elimine relações que passariam a apontar para a própria tag. Um mesmo nome normalizado só pode identificar um conceito canônico.
- Em `works` e `collections`, `semanticIds` contém somente vínculos diretos. Use até 64 IDs distintos por lista. `semanticMode` admite `shared` e `individual`, independentemente dos temas. Em séries, `semanticParts` aceita listas por temporada (`s1`) ou episódio (`s1e2`). Uma lista vazia explícita e uma parte ausente têm significados diferentes. Não replique vínculos herdados.
- Para completar classificações com um assistente, localize os IDs em `sync/index.json` e confira os vínculos diretos e herdados na última revisão. O assistente verifica a obra e a edição, compara as definições e aplica os IDs pertinentes mediante autorização. O painel valida os vínculos, aplica mudanças compatíveis e recalcula a afinidade. Não é preciso importar novamente a prévia.
- Em séries antológicas, use `semanticMode` igual a `individual` com `semanticParts` por temporada. Reserve `semanticIds` para conceitos da série inteira. Não estenda a sinopse da primeira temporada às demais.
- Grave vocabulário e alterações dependentes no mesmo commit. Se uma fusão ou exclusão concorrente invalidar vínculos, o Diagnóstico preserva os dois conjuntos para escolha. Campos independentes continuam sincronizáveis. Ao desfazer uma remoção, confira se surgiram novos vínculos desde a prévia.

A definição, os nomes e as justificativas são metadados públicos. Reserve observações pessoais para o diário. Não inclua imagens, URLs, HTML ou credenciais. A sincronização de conjuntos de IDs combina inclusões e remoções independentes desde a última base. Os demais campos seguem a resolução de conflitos comum. Uma alteração de nome mantém o ID, e o nome anterior pode ser conservado em `aliases`.

Na consulta, resolva a edição principal antes da coleção. Desde a 9.4.2, a primeira sequência narrativa vinculada tem prioridade para as tags da obra. Isso inclui a composição automática resolvida como `serial`, mesmo com temas individuais ou um antigo `semanticMode: "individual"`. Sem sequência, use a primeira coleção com compartilhamento explícito ou, na ausência dela, as tags da ficha.

Para uma temporada ou episódio, consulte a classificação da parte, da temporada e da série, nessa ordem. Na visão geral de uma obra em sequência prevalecem somente as tags da coleção. Nas séries fora de uma sequência, a visão geral reúne as tags gerais e as exceções ativas sem repetições. Associações e ancestrais não ampliam o conjunto. Para migrar vínculos antigos, apresente prévia, respeite a seleção e mantenha uma reversão isolada. Não junte automaticamente todas as tags dos volumes.

<a name="roadmap-8x"></a>

Consulte o [histórico da série 8.x](docs/historico/8.md) para localizar a introdução do GitHub Sync e do Motor de Tags.

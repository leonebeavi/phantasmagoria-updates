# Ferramentas e testes

O grupo `curadoria` inclui `9819-publicacao`, `9819-ofertas` e `9819-precos`. Os testes simulam a virada de data em São Paulo, lotes parciais, expiração, indisponibilidade, falha de leitura e reabertura sem consultar lojas.

Execute da raiz com Node.js 18 ou mais recente. Para verificar o repositório, use `node tools/verificar.mjs`. Para uma mudança do painel, escolha os grupos afetados. O seletor usa [core/](../core/) e dados sintéticos. Não baixa versões, não abre o vault pessoal e executa cada teste selecionado uma vez.

```sh
node tools/testar-publicacao.mjs
node tools/testar-grupo.cjs --listar
node tools/testar-grupo.cjs sync imagens
node tools/testar-grupo.cjs curadoria --sem-interface
node tools/testar-grupo.cjs --todos
```

| Grupo | Quando usar |
| --- | --- |
| `sync` | Transporte Git simulado, integração, perfis, vínculos, datas, correções parciais, exportação, Registro Rápido e auditoria |
| `imagens` | Pacotes locais, pedidos do Diagnóstico, otimização, recuperação e cliques |
| `afinidade` | Cálculos, classificação, tags, filtros e guia de avaliações |
| `curadoria` | Fila, evidências, ofertas, cobertura, retomada e links. Inclui independência das fontes, fila mensal, diagnóstico e consulta isolada da Raridade. |
| `estante` | Capas, fichas, coleções, ordenação, expansão e lançamentos |
| `jogos` | Campanha, platina, abandono e histórico entre dois vaults |
| `interface` | Conjunto completo de testes com Chromium |

- **Ambiente.** Git no PATH para o transporte. Para interface, módulos `playwright` e `lucide` e o Chromium do Playwright ou um executável indicado em `CHROMIUM_PATH` ou `CHROME`. Sem navegador, use `--sem-interface` para uma execução parcial. O resumo informa as omissões.
- **Escopo.** Sem argumentos, o seletor apenas lista os grupos. `--listar sync` mostra os nomes da seleção. Cada nome corresponde a `tools/testar-NOME.cjs`. `--todos` cobre a seleção vigente. Códigos de saída 0 para sucesso, 1 para falha e 2 para seleção ou configuração inválida.
- **Dados.** Consulte [GitHub Sync](../GITHUB-SYNC.md), [importação](../IMPORTAR.md) e [curadoria](../CURADORIA.md) para auditar dados, validar pacotes ou retomar uma fila real. Os testes não publicam resultados.

Se mudar a troca de títulos nas coleções, execute também `node tools/testar-707-capas.cjs core/main.js` com o Chromium do Playwright ou `CHROME` definido. Essa verificação longa repete os cenários de capas e cobre os títulos alternados.

### Validação de Afinidades · 10.0.0

A suíte `testar-1038-extensao.cjs` (grupo `afinidade`) cobre os limites individuais e agregados de leitura, a ausência de paginação, filtros, volumes, coleções mistas e a preservação do sinal histórico de afinidade.

O grupo `afinidade` inclui `testar-1000-continuidade.cjs` (ordem, perfil, estabilidade e cache), `testar-1000-cronologico.cjs` (corte por dia e cancelamento), `testar-1000-prospectivo.cjs` (captura, migração e comparação pareada) e `testar-815-diagnostico.cjs` (janela, busca, validação e exportação). Use somente dados sintéticos.

A nota anterior recebe a fração `min(0,8, n/(n+2)) / (1 + variância) / (1 + mudança)` da diferença até a média ponderada dos volumes anteriores. A variância é populacional. A mudança é a distância entre a média do último dia e a dos demais dias, ou zero sem dias anteriores. O controle fixo usa a fração 0,5. A previsão anterior usa zero.

## Coleta de ofertas

O coletor VTEX foi removido. A publicação aceita as observações históricas. Para conferir as quatro modalidades de execução, o seletor de lojas e a preservação do histórico sem rede, use `node tools/testar-aposentadoria-vtex.cjs`. O cenário está no grupo `curadoria`.

## Uso local e sincronização · 9.8.18

- `node tools/testar-9818-sessao.cjs core/main.js` verifica a cópia explícita, o isolamento por sessão, a mediana das últimas cinco reaberturas, a recusa de valores fora das categorias e a falha de permissão para copiar.
- `testar-9812-aparelho.cjs` cobre a abertura real dos modais com dados sintéticos em Chromium. Confere o descarte de aberturas interrompidas, mudanças de orientação e reaberturas internas.
- `testar-onda1-sync.cjs` verifica a separação dos perfis em duas rodadas de abandono e retomada de coleções.
- `medir-9816-fontes.cjs` confere os eventos no formulário e separa consultas, opções, erros e campos aceitos. Uma escolha parcial conta só os campos aplicados.

## Identificação e preenchimento por mídia · 9.8.16

`node tools/medir-9816-fontes.cjs core/main.js core/phantasmagoria.css` executa o formulário em Chromium com respostas simuladas do TMDB e do IGDB. Não consulta serviços externos nem grava fichas.

Para cada formato (filme, série, minissérie e jogo), os quatro casos positivos devem preencher cinco lacunas ao todo, preservando o título e a data existente (ano, mês ou dia). Os três conflitos, uma resposta vazia, uma data inválida e uma falha de serviço simulada devem deixar o formulário intacto. A data inválida deve impedir a consulta. A tabela conta a falha induzida em “erros”. Esses resultados cobrem o comportamento do formulário. A precisão das buscas reais precisa de amostra própria.

## Apresentação e datas de impressos · 9.8.13

Use os grupos `sync` e `afinidade` para conferir o painel resumido, os créditos recolhidos e os dois perfis. O teste `9813-impressos` cobre respostas parciais, indisponibilidade temporária e confirmação por edição.

## Conferência e limites · 9.8.12

- `node tools/medir-9812-cobertura.cjs core/main.js` combina a [amostra original](amostra-9812-cobertura.json) e o [recorte adicional](amostra-9817-datas.json). Mede 40 campos de identidades conhecidas. Separa as 23 estreias de temporada dos sete primeiros episódios. As datas de oito organizações incluem uma fundação com nome anterior. A ferramenta compara a precisão completa, parcial e divergente sem consultar o acervo ou a rede.
- `node tools/testar-grupo.cjs sync` inclui `9812-aparelho`, `9812-fontes` e `9812-limites`. Confira uma linha de resultado, falhas isoladas, toques e fontes simuladas.
- Para o teste real, siga a [conferência no Obsidian](../docs/VALIDACAO-9812.md). Não registre o acesso do aparelho nos testes automatizados.

## Cobertura e compatibilidade · 9.8.11

As amostras usam fontes públicas congeladas. As medições e os testes abaixo dispensam o acervo e credenciais. A linha de base de 9.8.10 continua válida. As conferências com equipamento físico estão no [roteiro de validação](../docs/VALIDACAO-9811.md).

| Comando na raiz | O que verificar |
| --- | --- |
| `node tools/medir-9811-duracao.cjs core/main.js` | [Duração de 12 filmes](amostra-9811-duracao.json), inclusive divergências e versões. |
| `node tools/medir-9811-autoria.cjs core/main.js` | [20 datas de dez autores](amostra-9811-autoria.json), com qualificadores de incerteza. |
| `node tools/medir-9811-identidade.cjs core/main.js` | [Identificação de filmes e produtos](amostra-9811-identidade.json). |
| `node tools/testar-grupo.cjs sync afinidade` | Inclui anúncio Steam, identificação e revisão em lote, formatos locais e reversão, sugestões, cadastro manual e os dois cenários 8.1.5 adaptados. |

A publicação usa `tools/publicar-core.mjs` conforme a seção de [manutenção](../README.md#manutenção). Execute também `node tools/build-core.mjs --check`, `node tools/verificar.mjs` e `node tools/testar-publicacao.mjs`. Confira a integridade no commit do GitHub antes de considerar a entrega concluída.

## Precisão e preenchimento · 9.8.10

| Comando na raiz | Cobertura |
| --- | --- |
| `node tools/medir-9810-precisao.cjs core/main.js` | Reproduz a [avaliação](../docs/ROADMAP.md#onda-4--atualização-autônoma) de 122 sugestões. Usa as fontes públicas registradas em [amostra-9810.json](amostra-9810.json) e interrompe se houver divergência em campo liberado ou perda de cobertura. |
| `node tools/testar-9810-precisao.cjs core/main.js` | Cadastro, conflitos de edição e origem sem alterar o cofre real. |
| `node tools/testar-9810-preencher.cjs core/main.js core/phantasmagoria.css` | Seleção, filtros, cancelamento, expiração, uma gravação por ficha, Desfazer e tela estreita. |
| `node tools/testar-811-editor.cjs core/main.js core/phantasmagoria.css` | Testa também uma ficha nova pelo cadastro manual. |

O avaliador e os testes de interface usam Playwright e Chromium. Guarde novas medições em amostras separadas. Mantenha a amostra anterior para detectar regressões. Uma decisão de aceitar a sugestão não substitui a verificação externa.

## Diagnóstico e revisões · 9.8.9

Execute na raiz com os dados sintéticos das suítes.

| Comando | Cobertura |
| --- | --- |
| `node tools/testar-989-compacto.cjs core/main.js core/phantasmagoria.css` | Altura das três linhas, quebra de texto, botões de toque e funcionamento da fila sem o painel de ajuda. Requer Playwright e Chromium. |
| `node tools/testar-989-decisoes.cjs core/main.js` | Procedência, decisões locais, desfazer e proteção de dados. |
| `node tools/testar-988-metadados.cjs core/main.js` | Cobertura por fonte e por campo, revisão de sugestões e conflitos. |

## Metadados e retratos · 9.8.8

Os testes abaixo usam somente dados controlados. As suítes de interface utilizam Chromium com Playwright.

| Comando na raiz | Cobertura |
| --- | --- |
| `node tools/testar-988-wikidata.cjs core/main.js` | Identificadores, títulos, tipos, edições, volumes, ambiguidades, cancelamento e limites de rede simulados. |
| `node tools/testar-988-metadados.cjs core/main.js core/phantasmagoria.css` | Retomada, privacidade, prévia por campo, contagem, vínculos Steam, idioma, duração, alterações concorrentes e composição de lote. |
| `node tools/testar-984-lixeira.cjs core/main.js core/phantasmagoria.css` | Referência de auditoria, vínculo ativo, nota homônima, incorporação, confirmação, cancelamento, lixeira local e proteção contra alterações durante a operação. |

## Fila local de datas · 9.8.7

Execute os testes com dados sintéticos. O grupo `sync` inclui os dois. Para testar a interface, use Playwright com Chromium.

| Comando na raiz | Cobertura |
| --- | --- |
| `node tools/testar-987-fila.cjs core/main.js` | Estado por dispositivo, revisão, concorrência, fila inválida, retomada, pausas, cotas e falha de gravação. |
| `node tools/testar-987-interface.cjs core/main.js core/phantasmagoria.css` | Diagnóstico com toque, ativação e pausa, fontes simuladas, temporadas, bloqueios por episódio, prévia e conflitos de datas. |

## Acesso ao catálogo · 9.8.6

Execute os testes na raiz com respostas simuladas. O [Worker opcional do IGDB](igdb/worker.mjs) é um módulo separado do plugin. O núcleo funciona sem instalá-lo. O [guia](../docs/fontes/CONFIGURAR.md) descreve a configuração no painel da Cloudflare.

| Comando | Cobertura |
| --- | --- |
| `node tools/testar-986-acesso.cjs core/main.js` | Cofre, persistência, isolamento entre fontes e falhas de acesso |
| `node tools/testar-986-logo.cjs core/main.js` | Escolha e validação da marca, bloqueios e reaproveitamento local |
| `node tools/testar-986-worker.cjs` | Autorização, entrada limitada, validação e emissão de tokens com armazenamento simulado |

## Regressões da 9.8.4 e 9.8.5

As verificações usam apenas fichas, imagens e gerenciadores simulados. Execute na raiz.

| Comando | Cobertura |
| --- | --- |
| `node tools/testar-984-lixeira.cjs core/main.js core/phantasmagoria.css` | Abrir, cancelar e mover capas e retratos JPG ou SVG. Proteger referências novas, backups e arquivos alterados. Identificar nascimento pendente com retrato presente. Na 9.8.5, distinguir extensões e nomes parecidos, indicar a origem do bloqueio e restaurar uma única cópia sem apagar a imagem. |
| `node tools/testar-onda2-autoria.cjs core/main.js` | Retrato por caminho, link, incorporação ou nome curto inequívoco. Ausência de arquivo e nomes repetidos. |
| `node tools/testar-onda2-interface.cjs core/main.js core/phantasmagoria.css` | Diagnóstico sem atalhos repetidos ou seções recolhíveis, com filtro, seleção, rolagem e foco preservados. |
| `node tools/testar-831-sistema.cjs core/main.js core/phantasmagoria.css` | Recuperação de vínculos somente em Backup e Recuperação, com controles iniciais e largura verificados. |
| `node tools/testar-onda3-interface.cjs core/main.js core/phantasmagoria.css` | Acesso por botão e janela dedicada para cada fonte. |

## Regressões da 9.8.3

As três primeiras suítes entram no grupo `sync` sem interface. A última usa Chromium e Playwright. Todas usam respostas sintéticas e funcionam sem credenciais reais. Execute os comandos na raiz.

| Comando | Cobertura |
| --- | --- |
| `node tools/testar-onda3-cache.cjs core/main.js` | Escopo público, separação de consultas, cópias independentes, validade HTTP, limites de memória e pausa. |
| `node tools/testar-onda3-tmdb.cjs core/main.js` | Filmes, séries, minisséries, bloqueio de temporadas, direção, origem, estreia em cinema brasileiro, erros e limite da fonte. |
| `node tools/testar-onda3-igdb.cjs core/main.js` | Título, jogo principal, plataforma, edição, desenvolvimento, data parcial, privacidade e divergência de identificação. |
| `node tools/testar-onda3-interface.cjs core/main.js core/phantasmagoria.css` | Toque em 390 e 1024 px, créditos, marca automática, persistência, reabertura, remoção de acesso, resposta tardia e seleção de campos. |

A simulação testa o comportamento do plugin. Anote as medições independentes de qualidade e cobertura conforme o [guia de fontes](../docs/fontes/README.md#evidência-e-próximos-testes). Não inclua tokens, respostas brutas ou conteúdo do acervo nos testes.

## Regressões da 9.8.2

Execute na raiz com dados sintéticos. As três primeiras suítes fazem parte do grupo `sync` sem interface. O último comando estende o teste de interface da 9.8.1.

| Comando | Cobertura |
| --- | --- |
| `node tools/testar-onda2-autoria.cjs core/main.js` | Homônimos em ordens diferentes, pseudônimos, identificadores incompatíveis e créditos já vinculados por perfil. |
| `node tools/testar-onda2-campos.cjs core/main.js` | ISBN, ISSN, “Sem ISBN”, produtos, edições locais e preservação de registros antigos. |
| `node tools/testar-onda2-recuperacao.cjs core/main.js` | Conferência do ponto, seleção, isolamento entre vaults, conflitos, falha de gravação e reversão. |
| `node tools/testar-onda2-interface.cjs core/main.js core/phantasmagoria.css` | 208 alertas, busca com altura reduzida, rolagem, controles de toque e seleção nas duas orientações. |

O ensaio em navegador simula o espaço ocupado pelo teclado. Para validar no iPad, abra o Diagnóstico com várias pendências, role a lista, toque na busca e gire o aparelho. Confira se o campo continua visível, o cursor permanece ativo e a seleção é preservada ao fechar o teclado.

## Regressões da 9.8.1

O grupo `sync` também exercita a Onda 2. As três primeiras suítes rodam sem interface. A última utiliza a base sintética de `testar-822-diagnostico.cjs`, Playwright e Chromium. Execute a partir da raiz.

| Comando | Cobertura |
| --- | --- |
| `node tools/testar-onda2-identidade.cjs` | Correspondência, colisões, revisão e separação de perfis |
| `node tools/testar-onda2-validacao.cjs` | Onze grupos de alertas e controles negativos |
| `node tools/testar-onda2-dispensas.cjs` | Decisões por campo, adiamentos, renomeação e identidade dos pedidos |
| `node tools/testar-onda2-interface.cjs core/main.js core/phantasmagoria.css` | Foco, rolagem, filtros, seleção, imagens e toque |

## Regressões da 9.8.0

O grupo `sync` inclui quatro verificações da primeira onda. Os cenários trabalham com dados sintéticos e podem ser executados separadamente a partir da raiz.

| Comando | Evidência |
| --- | --- |
| `node tools/testar-onda1-sync.cjs` | Abandono por perfil, retomada e reutilização de validações |
| `node tools/testar-onda1-vinculos.cjs` | Renomeação, exclusão com reversão e escopo de tags |
| `node tools/testar-onda1-diagnostico.cjs` | Abertura de capa, explicação das tags e motivos de exportação sem conteúdo privado |
| `node tools/testar-onda1-indice.cjs` | Invalidação, isolamento e contagem de leituras em 2.000 notas |
| `node tools/testar-planos-apify.cjs` | Verificação independente de limites fictícios de uma ou duas contas, sem rede ou cobrança |

O ensaio do índice compara consultas e leitura dos documentos. Meça separadamente a renderização no dispositivo. As limitações e os testes históricos pendentes estão no [roadmap](../docs/ROADMAP.md).

## Benchmark de afinidade (9.9.7)

`node tools/bench-afinidade.cjs core/main.js` mede MAE, viés, AUC, Top 20%, Spearman, AUC de risco e ganho de tags em dados sintéticos (executado também na CI). Para validação retrospectiva local sobre `sync/` sem expor títulos privados, use `node tools/bench-afinidade.cjs core/main.js --sync`. Para o segundo perfil acrescente `--profile=partner`. O adaptador lê as colunas e os créditos por identidade, ignora registros excluídos e preserva as datas registradas.

O grupo `afinidade` inclui testes sintéticos de cache no painel e no Sync, cortes temporais de volumes, comparação de tags com novo ajuste e adaptação das tabelas dos dois perfis.

## Testes históricos e limpeza (9.7)

A partir da 9.7.0, a pasta `tools/` mantém apenas as suítes ativas do [seletor](testar-grupo.cjs), `testar-publicacao.mjs`, `bench-afinidade.cjs` e os testes internos legados extraídos do núcleo em `selfcheck-legado.cjs`. Suítes anteriores fora do seletor foram removidas e permanecem acessíveis no histórico Git quando necessário.

## Estrutura modular (`src/`) e build

O código-fonte do núcleo fica dividido em 10 módulos por domínio em [src/](../src/) (ordenados em [src/manifest.json](../src/manifest.json)). Ao editar qualquer módulo em `src/`, gere o artefato final com:

```sh
node tools/build-core.mjs          # remonta core/main.js e valida sintaxe
node tools/build-core.mjs --check  # verifica correspondência byte a byte (CI)
```

## Publicação do painel

`node tools/testar-publicacao.mjs` simula a geração em um diretório temporário com dados fictícios. Verifica versão, sintaxe, alterações de estilo, integridade e falta de pacotes. Para publicar, siga [Manutenção](../README.md#manutenção).

O teste `node tools/testar-grupo.cjs diario` verifica o editor de Pensamento e Ideia em larguras de desktop, iPad e celular, o contador e os atalhos de formatação.

## Catálogo · 9.9.3

Execute `node tools/testar-grupo.cjs sync` com Chromium e Playwright para incluir os seis testes da versão. Os casos usam serviços simulados e não exigem credenciais.

- `testar-993-fontes.cjs` e `testar-993-books.cjs` verificam a chave local, a requisição por ISBN, a validação de edição, as cotas e a aplicação seletiva.
- `testar-993-anilist.cjs` e `testar-993-tmdb.cjs` verificam os formatos consultados, os atributos compatíveis e as rotas individuais.
- `testar-993-idiomas.cjs` verifica o editor, a ficha, o rascunho e duas instâncias do Sync.
- `testar-993-duracao.cjs` verifica o aproveitamento de durações válidas e as proteções dos dados existentes. Para repetir a comparação local de montagens, execute `node tools/medir-9811-duracao.cjs core/main.js`.

## Integração de Fontes · 9.9.4

O grupo `sync` inclui `testar-994-cadastro.cjs`, `testar-994-capas.cjs`, `testar-994-metadados.cjs` e `testar-994-fila.cjs`. Use `node tools/testar-grupo.cjs sync` para executar também o fluxo de acesso e preenchimento em tela estreita de `testar-993-books.cjs`. Os testes usam credenciais e respostas simuladas. O teste do Worker verifica o envio do campo de capa.

## Conferência no Diagnóstico · 9.9.5

O grupo `node tools/testar-grupo.cjs sync` inclui os testes da conferência. `testar-995-sessao.cjs` simula 2.344 fichas, interrupções e alterações concorrentes. `testar-995-interface.cjs` verifica a barra e a retomada no Chromium. `testar-995-seguranca.cjs` cobre as condições para preencher campos verificados. Os três usam dados sintéticos.

## Publicação e testes por área

- **Escrita e resenhas** — execute `node tools/testar-1042-editores.cjs` e `node tools/testar-1042-subsecoes.cjs` na raiz com Playwright, Chromium e Lucide (`lucide`). Para usar um executável local, defina `CHROMIUM_PATH`. Os testes usam dados sintéticos e verificam os campos, os rascunhos, a exclusão com confirmação, a preservação da ficha e o tamanho dos botões em relação ao Início, as bordas, a centralização dos ícones e a área de toque.

- **Estatísticas e Diário** — na raiz, execute `node tools/testar-1040-estatisticas.cjs` e `node tools/testar-1040-diario.cjs` com Playwright e Chromium (`CHROMIUM_PATH`). Os testes verificam períodos, contagem por obra, idiomas, legendas e o alinhamento ao expandir e recolher textos. Execute também `node tools/testar-grupo.cjs diario`.

- Para retomar uma etapa de desenvolvimento, consulte a seção correspondente do [roadmap](../docs/ROADMAP.md). Atualize o andamento e as evidências na entrega. Preserve a separação entre o catálogo e as rotinas comerciais. O plano não concede autorização para outras etapas.
- Consulte a versão em [version.json](../version.json) e confirme o [manifesto do núcleo](../core/manifest.json) na mesma revisão. Edite diretamente `core/main.js`. O publicador sincroniza `src/` automaticamente a partir da mesma base. Se optar por editar os módulos, remonte com `node tools/build-core.mjs` antes de publicar. Nunca sobrescreva alterações divergentes. Inclua os módulos alterados no commit e confira a árvore final com `node tools/build-core.mjs --check`, `node tools/verificar.mjs` e `node tools/testar-publicacao.mjs`. Edite o CSS em `core/phantasmagoria.css` e siga [Manutenção](../README.md#manutenção). Use [os grupos de testes](README.md) para cobrir as mudanças sem executar a mesma suíte duas vezes. O comando `node tools/publicar-core.mjs X.Y.Z` verifica `src/`, compara os arquivos com a base em HEAD, troca as versões, simula a atualização e gera o pacote, o recibo e o índice localmente. Confira o resultado. Mantenha esses arquivos no mesmo commit da publicação e teste antes de enviá-lo.
- Nunca copie o vault, pastas de usuário, credenciais ou dados do acervo para o código ou para os testes. Preserve as rotas de instalação referenciadas em `version.json`.
- Separe mudanças do plugin de operações de catálogo. Preserve o fluxo do atualizador, as preferências, o visual e o uso por toque. Reutilize o Diagnóstico, a prévia, a seleção e a reversão.
- Use `panelImage` para imagens do painel. Mantenha o clique e o toque no controle que contém a imagem, inclusive na página da obra. Confira com `node tools/testar-cliques-imagens.cjs main.js phantasmagoria.css`.
- Atualize versão e documentação. Teste regressões antes de publicar. Para imagens use `tools/testar-820-assets.cjs`, `tools/testar-820-interface.cjs` e `tools/testar-822-diagnostico.cjs` com a versão instalada de `main.js` e dados sintéticos. Confira os pedidos com `tools/testar-822-pedido.cjs`.
- Para otimização de imagens, rode também `tools/testar-830-imagens.cjs`, `tools/testar-831-imagens.cjs` e `tools/testar-831-sistema.cjs` com o núcleo e o CSS. Respeite os limites de resolução vigentes, a recuperação e a proteção contra recompressão. Para mudanças no Sync, execute também os testes de integração, exportação, datas, Registro Rápido e interface descritos na [auditoria de integração](../GITHUB-SYNC.md#auditoria-de-integração--821).
- Use dados sintéticos. Inclua núcleo, módulos afetados, manifesto, hashes, pacote, recibo, índice e documentação no mesmo commit. Confirme o commit e o GitHub Actions. Execute os testes abaixo quando pertinentes, descontando os já cobertos pelos grupos.
- Horários e avaliações seguem [eventos e progresso](../GITHUB-SYNC.md#eventos-e-progresso). Execute `node tools/testar-835-horarios.cjs main.js`.
- Tags, busca e as duas formas de afinidade automática exigem o grupo `afinidade`. Para Curadoria e Raridade, use o grupo `curadoria`, os [testes comerciais](../CURADORIA.md#verificação), Sync e interface.
- Histórico de jogos — preserve os IDs de eventos de platina (prefixo `platina-`), a data da campanha em `finished` e a última atividade em `date`. Teste com dois vaults sintéticos em `node tools/testar-platina-sync.cjs main.js`.
- Jogos e ordem das coleções — campanha concluída e meta de platina são independentes. Teste de regressão com Chromium e Playwright em `node tools/testar-920-jogos.cjs main.js phantasmagoria.css`.
- Ao alterar o Diagnóstico de Curadoria e Raridade, rode `tools/testar-910-cobertura.cjs` e `tools/testar-barras.cjs` com o núcleo instalado. Separe conclusão da fila, itens verificados e volumes fora da rodada. Na Curadoria, some estes últimos à cobertura amarela e discrimine-os na dica. Use `quiet657` nos cartões e faixas para preservar a identificação acessível e evitar dicas nativas duplicadas.
- Para alterações de hover de temas ou do limite local da Curadoria, execute também `tools/testar-902-hover-preco.cjs`. Preserve a paleta, a animação de capas e o tooltip único.
- Para mudanças de confiança, links equivalentes, preço/motivo e ordem das abas, execute também `tools/testar-903-curadoria.cjs`. Antes de publicar a curadoria, verifique e registre a comparação com o destino de compra padrão; não aceite lojas fora da lista aprovada.
- Filtros e raridade exigem `tools/testar-904-raridade.cjs`.
- Para mudanças nos cards e filtros de Recomendado, execute `node tools/testar-911-recomendado.cjs main.js` com Chromium e Playwright.
- Execute também `node tools/testar-915-curadoria.cjs main.js`.
- Para o Guia de Estrelinhas, execute `node tools/testar-917-guia.cjs main.js` com Chromium e Playwright.
- Destinos de compra exigem `node tools/testar-links.cjs main.js` e `node tools/testar-pesquisa-wishlist.cjs`.

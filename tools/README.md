# Ferramentas e testes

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

## Testes históricos

O número no nome identifica a origem do teste. Muitos continuam válidos. A lista do [seletor](testar-grupo.cjs) indica os recomendados para o núcleo atual. Não execute todos os arquivos por padrão de nome. Alguns exigem a interface, a estrutura de dados ou o manifesto da época.

- `testar-800-instalacao.cjs` compara o JavaScript e manifesto de origem com o JavaScript de destino de **um** pacote. Requer os arquivos dessas duas revisões e o pacote local.
- `testar-800-regressao.cjs` espera a versão 8.2.2. Ele usa trechos das suítes 707, 611 e 460. As suítes de layout antigas também usam arquivos vizinhos.
- O pedido unificado de imagens é coberto por `testar-822-diagnostico.cjs`. O modal separado da 8.2.0 foi descontinuado.
- Para reproduzir uma nota de versão antiga, use apenas a revisão correspondente. A seleção atual dispensa essa consulta.

### Suítes cumulativas consolidadas

Para `testar-NNN-regressao.cjs`, os números à direita conservam as verificações dos números à esquerda com a expectativa de versão da suíte posterior.

| Anteriores | Mantida | Anteriores | Mantida |
| --- | --- | --- | --- |
| 410, 420 | 421 | 441, 442, 443 | 444 |
| 4410 | 4411 | 4412, 4413, 450, 451 | 452 |
| 453 | 454 | 455 | 456 |
| 461, 462 | 463 | 504, 521 | 530 |
| 550, 551 | 552 | 560 | 561 |
| 563 | 564 | 570, 571, 574, 575, 580–584 | 588 |
| 586 | 587 | 589 | 600 |
| 612, 700–706 | 707 | | |

## Publicação do painel

`node tools/testar-publicacao.mjs` simula a geração em um diretório temporário com dados fictícios. Verifica versão, sintaxe, alterações de estilo, integridade e falta de pacotes. Para publicar, siga [Manutenção](../README.md#manutenção).

O teste `node tools/testar-grupo.cjs diario` verifica o editor de Pensamento e Ideia em larguras de desktop, iPad e celular, o contador e os atalhos de formatação.

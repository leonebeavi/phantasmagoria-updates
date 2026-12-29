# Phantasmagoria · Diário

A versão **9.2.6** chega pelo atualizador da **9.2.5**. Versões anteriores seguem a cadeia de atualizações.

## 9.2.6 · 28/12/2026 — Capas, Retratos e Abandono

A capa de uma obra ou coleção abandonada e o retrato de um autor falecido mantêm as cores originais na própria ficha. Nas outras páginas, continuam em cinza.

O progresso de uma obra abandonada aparece em vermelho com um X no lugar do círculo. O histórico mantém o X no registro de abandono mesmo depois de uma retomada.

Teste com dados sintéticos em Chromium e Playwright usando `node tools/testar-abandono.cjs main.js phantasmagoria.css`.

## 9.2.5 · 28/12/2026 — Cobertura da Curadoria

O amarelo inclui os volumes fora da rodada por regra de sequência. A dica distingue os itens verificados dos volumes fora da rodada. Só os casos sem resultado seguro ficam na faixa cinza da Curadoria. A Raridade mantém o cálculo anterior.

## 9.2.4 · 28/12/2026 — Cliques em imagens

Clicar ou tocar em capas, retratos e miniaturas segue o link ou executa a ação do cartão sem abrir a imagem ampliada. A regra também vale nas páginas de obra e no Diagnóstico. Imagens sem ação ficam estáticas. Os botões de visualização e o recorte manual continuam disponíveis.

Teste com Chromium e Playwright em `node tools/testar-cliques-imagens.cjs main.js phantasmagoria.css`.

## 9.2.3 · 28/12/2026 — Dicas das barras

No Diagnóstico, as dicas aparecem abaixo dos cartões. O título da dica acompanha a cor do cartão, amarelo em Curadoria e violeta em Raridade.

## 9.2.2 · 28/12/2026 — Histórico de Platina

- Depois de zerar um jogo com a meta **Platinar 100%**, a situação aparece como **Platina** na cor de **Em Andamento**. Aos 100%, volta a **Concluído** e a sequência pode ser sugerida.
- Use **Registrar Progresso** para informar a data e o novo percentual. A linha **Concluído** conserva a data da campanha. Cada novo avanço ganha uma linha **Platina** no histórico e no Diário. O lápis edita a linha selecionada.
- A platina conta como atividade. A campanha conta uma vez, no mês em que foi concluída. Se um novo registro concluir a campanha e atingir os 100% ao mesmo tempo, os dois eventos terão a mesma data e hora.
- O Sync mantém o formato atual. Os novos eventos de platina têm IDs próprios com o prefixo `platina-` e situação canônica de conclusão. O perfil mantém a data da campanha em `finished` e a última atividade em `date`. Não há migração de registros anteriores.

## 9.2.1 · 28/12/2026 — Dicas do Diagnóstico

Em Curadoria e Raridade, os cartões deixam de repetir o resumo ao passar o cursor. Cada faixa da barra mostra uma única dica com a quantidade e o total. O toque e a navegação por teclado continuam disponíveis, com identificação para leitores de tela.

## 9.2.0 · 28/12/2026 — Campanha e Platina

- Concluir a campanha mantém a situação **Concluído** e conta uma obra na coleção. Os cards mostram a barra e o percentual registrado. Um troféu identifica a Platina.
- Com **Objetivo → Platinar 100%**, o jogo permanece em **Continuar** ou no destaque do Início até atingir 100%. Registrar Progresso permite atualizar a platina depois de terminar a campanha. Sem percentual informado, a meta continua aberta.
- Em coleções com ordem definida, a próxima obra é sugerida depois de cumprir a meta. O Oráculo, Recomendado e o atalho de registro da coleção seguem a mesma ordem. Jogos iniciados manualmente continuam acessíveis. A capa automática prioriza o jogo em andamento e depois a platina pendente.
- Com **Objetivo → Zerar**, concluir a campanha já libera a sequência. Jogos sem objetivo de platina continuam com essa regra. A atualização dispensa migração e preserva avaliações, datas e histórico.

Teste de regressão com dados sintéticos em Chromium e Playwright, usando `node tools/testar-920-jogos.cjs main.js phantasmagoria.css`.

## 9.1.11 · 28/12/2026 — Cobertura da wishlist

As duas barras usam a mesma base da wishlist. A porcentagem e a faixa amarela ou violeta mostram os itens verificados. O cinza reúne os itens fora da rodada e os casos encerrados sem resultado seguro. As listras indicam pendências. Passe o cursor, toque ou use Tab em cada faixa para consultar a quantidade e o total.

A regra da sequência de volumes continua valendo só para a seleção diária. O percentual colorido pode ficar abaixo de 100% mesmo quando a fila terminou. A data indica a publicação recebida.

Teste com `node tools/testar-910-cobertura.cjs main.js` e `node tools/testar-barras.cjs main.js` (Chromium e Playwright).

## 9.1.10 · 28/12/2026 — Links de compra

- A wishlist e o editor mostram links diretos conferidos por perfil e edição. Sem destino válido, o menu oferece uma busca pelo ISBN, título, volume ou código do produto. Jogos digitais usam a Steam.
- Ao abrir uma compra, o plugin consulta a loja. Se a página tiver sido removida ou devolver um erro 404 ou 410, o plugin abre a busca e avisa. A conferência usa o endereço público do produto. Ela não envia a ficha, o perfil ou as credenciais do Sync à loja.
- A seleção exclui links repetidos, inclusive variações do mesmo jogo na Steam. A indicação de menor preço de colecionável não exige um desconto fictício. O Diagnóstico distingue análises concluídas de ofertas disponíveis.

## 9.1.9 · 28/12/2026 — Ícones de Recomendado

- O ícone de Outros e a sacola compartilham o tamanho de 15 px e a mesma espessura de traço.

## 9.1.8 · 28/12/2026 — Ícone de Outros

- Em Recomendado, os cards de compra sem selo de afinidade exibem o ícone de Outros na cor do card, centralizado acima da sacola.

## 9.1.7 · 28/12/2026 — Guia de Estrelinhas

- O Início usa a data e a hora da última avaliação no histórico para ordenar as capas de cada faixa. Corrigir um evento pelo Sync atualiza a posição da capa ao recarregar o Início. Se o evento estiver ausente, o guia recorre aos dados da ficha.
- Cada faixa mantém até três exemplos do perfil pessoal e uma capa por sequência. A leitura é compartilhada com Atualizações Recentes e não altera registros.

## 9.1.6 · 28/12/2026 — Menu único em Recomendado

- O menu Afinidades agora inclui Maior Preço e Menor Preço, depois de Sem Afinidade. Selecione Afinidades para voltar à ordem habitual. O seletor separado de ordem foi removido da barra e das preferências.
- Se havia uma faixa específica e uma ordem de preço salvas juntas, a faixa tem prioridade. O preço máximo continua restrito ao Início.

## 9.1.5 · 28/12/2026 — Curadoria por coleção

Em toda a Curadoria, por perfil e série, selecione o volume 1 se nada estiver adquirido. Com volumes adquiridos, inclua todas as lacunas anteriores ao maior e o volume imediatamente seguinte. Entre 1, 3 e 7 adquiridos, entram 2, 4, 5, 6 e 8. Nunca pule para volumes seguintes por falta de oferta. Admita também volumes com raridade comprovada vigente. Preserve os requisitos de desejo e não aquisição, trate coleções independentes individualmente e audite todos os volumes na raridade. Apenas no Início, após aplicar preferências, mostre o LEGO mais barato e a Figure mais barata, além de todos os raros elegíveis, sem duplicar itens.

Use Amazon Brasil, Mercado Livre, Shopee e Estante Virtual. Pesquise fora dessas lojas só diante de indícios de raridade excepcional, apenas como fonte complementar. Nunca ofereça links externos, inclusive Magalu ou Ri Happy. Mantenha os registros históricos e os links cadastrados. Confirme vendedor, reputação, procedência, condição e edição. Em jogos, a única loja digital é Steam. Havendo Steam, use apenas a Steam. Para títulos sem Steam, procure mídia física para a plataforma correta, priorizando Amazon e Mercado Livre. Desconsidere jogos muito antigos mais acessíveis por emulação, com análise individual e sem corte automático por ano. Para decisões diárias de jogos em mídia física, confirme disco ou cartucho original e inclua physical=true. Exclua códigos, contas e aluguéis. O menu de compra mostra o preço da Curadoria uma vez por destino Steam.

## 9.1.4 · 28/12/2026 — Preços em Recomendado

- O Preço Máximo de Início limita somente as oportunidades por preço na Curadoria do Início. Em Recomendado, as ofertas válidas permanecem nos cards e no menu de compra independentemente desse teto.
- Em Recomendado, use Padrão, Maior Preço ou Menor Preço. A ordem por preço considera o valor exibido no card, sem frete. Empates preservam a ordem anterior e itens sem preço ficam no fim. A opção inicial pode ser definida em Sistema → Preferências → Recomendado → Ordem.

## 9.1.3 · 28/12/2026 — Estrela de Curadoria e Raridade

- Em Recomendado, a estrela do card indica Curadoria em dourado, Raridade em roxo e ambas com o mesmo degradê do filtro combinado. A cor reflete os destaques do item, independentemente do filtro selecionado.

## 9.1.2 · 28/12/2026 — Verificações no Diagnóstico

- Em Sistema → Diagnóstico, Curadoria e Raridade exibem a data completa da última publicação no horário de São Paulo, o total verificado e o percentual de cobertura. Cada cartão soma os dois perfis somente para exibição. As filas e os dados continuam separados.
- Em telas estreitas, os cartões ficam um abaixo do outro. Avisos de cache, expiração e falha de leitura continuam visíveis.

## 9.1.1 · 28/12/2026 — Afinidades em Recomendado

- Em Recomendado → Afinidades, **Sem Afinidade** mostra só cards sem previsão. A opção também está disponível como filtro inicial. Uma previsão baixa ou igual a zero permanece em Baixa.
- Os cards sem previsão aparecem depois dos que têm nota, mesmo ao combinar Curadoria e Raridade. Em Comprar no Início, LEGO e Figures ficam depois das obras selecionadas pelo rodízio.
- Os motivos seguem a cor da mídia. Os cards de Outros usam a mesma cor do ícone da estante.

## 9.1.0 · 28/12/2026 — Cobertura da Curadoria

- A rotina externa persiste o progresso por perfil e edição e retoma pendências em lotes. Consulte [CURADORIA.md](CURADORIA.md).
- Em Sistema → Diagnóstico, confira quantos itens foram verificados do total elegível em cada perfil. As linhas de Curadoria diária (modo Inteligente) e Raridade usam as datas dos últimos lotes sincronizados, no horário de São Paulo. Dados anteriores, expirados e leituras com falha ficam sinalizados. A tela usa o cache do Sync, sem novas pesquisas no aparelho.
- Teste sintético com `node tools/testar-910-cobertura.cjs main.js`.

## 9.0.3 · 28/12/2026 — Curadoria e navegação

- Preferências de aba abrem em Início e seguem a ordem da navegação; Recomendado precede Diário.
- Menu omite o link de compra padrão quando ele aponta para a mesma página de produto da Curadoria (incluindo ASIN e aplicativo Steam equivalentes), sem alterar o cadastro. Curadoria aceita somente domínios comerciais aprovados e o Flick compara primeiro o preço e disponibilidade do link padrão. Preço, motivo e separador sólido na mesma linha, com espaçamento simétrico.
- Pesquisa por identificadores, lotes por mídia, prioridade por afinidade e rodízio por última verificação; sem teto total de oportunidades. A rotina e seus limites estão em CURADORIA.md.
- Teste sintético: `node tools/testar-903-curadoria.cjs main.js`.

## 9.0.2 · 28/12/2026 — Hover temático e preço máximo

- Dica de temas única em desktop e iPadOS, ancorada ao cartão, normalmente abaixo (ou acima quando não há espaço), sem seguir o cursor, com a paleta oficial e atualização da capa em destaque. A animação de capas permanece a mesma.
- Em Sistema → Preferências → Início, no modo Inteligente, Preço Máximo (R$) é um campo opcional. Filtra ofertas por preço, inclusive usado vantajoso, tanto em Curadoria quanto no Recomendado, sem suprimir raridade, reposição ou pré-venda. Em branco, sem limite; não modifica a seleção diária nem links permanentes.
- Teste sintético: `node tools/testar-902-hover-preco.cjs main.js`.

## 9.0.1 · 28/12/2026 — Preferências do Início

- Comprar é uma única preferência global em Sistema → Preferências → Início, no mesmo grid. O coração inclui os itens dela, sem controle separado. Removidos a divisória Comprar e o texto redundante.

## 9.0.0 · 28/12/2026 — Curadoria Inteligente

- Em Sistema → Comprar, escolha Dinâmico ou Inteligente por perfil. O novo modo mostra oportunidades verificadas do Flick, seis cartões inicialmente e Ver Mais sem limite total. Afinidade prioriza a pesquisa e a ordenação, sem excluir oportunidades.
- No Recomendado, o shine suave amarelo, o brilho da cor do cartão e o filtro identificam oportunidades sem alterar a ordem habitual. Preço verde-água, referência riscada quando comprovada, links de ofertas no menu de compra.
- Curadoria externa, diária às 08:00 (Brasília), via GitHub Sync; o catálogo e os links originais permanecem intactos. A ausência ou expiração de um lote válido retorna ao Comprar dinâmico. Consulte [CURADORIA.md](CURADORIA.md) para o protocolo, fontes, validação, privacidade e cobertura.

## 8.3.5 · 28/12/2026 — Histórico consistente

- Horário obrigatório no histórico, inclusive em edição manual, Registro Rápido/importação e GitHub Sync. Pacotes legados são normalizados; horários inválidos são recusados.
- O consumo histórico sem horário usa 18:00 e sua avaliação ocorre na mesma data, um minuto depois (18:01). Horários conhecidos e reavaliações posteriores permanecem intactos.
- O Diagnóstico oferece revisão reversível de horários ausentes. O Sync normaliza registros legados antes da gravação e impede publicar eventos sem horário. Teste sintético: `node tools/testar-835-horarios.cjs main.js`.

## 8.3.4 · 28/12/2026 — Aviso de sincronização

Um ponto na engrenagem de Sistema substitui o botão separado do GitHub Sync. Amarelo indica lotes pendentes. Vermelho indica falha ou conflito e tem prioridade. O ponto desaparece quando não há pendências. Consulte os detalhes em Sistema → Diagnóstico.

## 8.3.3 · 28/12/2026 — GitHub Sync no Diagnóstico

O status e a prévia do último lote ficam à esquerda, com as ações alinhadas à direita. Os vínculos compartilham um título e os nomes longos podem ocupar mais de uma linha.

## 8.3.2 · 28/12/2026 — Botões de Sistema

Os botões de Sistema voltam ao formato compacto da 8.3.0, com rótulos em texto. As janelas mantêm os ícones nos títulos e as funções da 8.3.1.

## 8.3.1 · 28/12/2026 — Sistema e armazenamento

- **Sistema → Otimizar Armazenamento → Revisar Vínculos** lê as notas e confere o índice, inclusive links abreviados, aliases e endereços codificados. A revisão é independente da compressão. Confira as miniaturas e use **Vincular** para escolher uma ficha sem imagem do tipo correto. A seleção sugere nomes parecidos sem atribuição automática. A confirmação substitui o último lote de Desfazer do Registro Rápido.
- Selecione imagens sem uso e use **Mover para Quarentena**. É possível restaurar ou enviar à lixeira após confirmação. Arquivos em quarentena ainda ocupam espaço. Referências externas podem não aparecer. A pasta Originais e os backups de atualização são preservados.
- **Analisar Imagens** compara arquivos um por vez. A prévia mostra o formato e a resolução de saída. Metas no lado maior de 1.600 px para capas (qualidade 90), 1.000 px para retratos (85) e 800 px para logotipos identificados (codificação sem perdas após redimensionamento). Cada proposta exige economia de ao menos 12% e verificação visual automatizada. Imagens já otimizadas ficam protegidas contra novas compressões.
- Conversão local para WebP em fichas com caminhos explícitos que permitem migração. A operação verifica a cópia, o destino e os vínculos antes de remover o arquivo anterior. Em casos ambíguos mantém a extensão. Use **Desfazer Otimização** para restaurar imagens e vínculos antes de liberar espaço. Não edite as notas em outro aparelho durante o processo.
- Catálogo, atualização, recuperação, exportação, links, diagnóstico e GitHub Sync compartilham o padrão visual de Sistema. O relatório por editora aparece na consulta do catálogo. O Diagnóstico mostra a fila e as opções de recuperação diretamente.
- Testes com Chromium em `tools/testar-831-imagens.cjs` e `tools/testar-831-sistema.cjs`, com o núcleo e o CSS. O pacote incorpora o codificador local de @jsquash/webp 1.5.0 e os avisos de licença de jSquash e libwebp.

## 8.3.0 · 28/12/2026 — Otimizar Armazenamento

Em **Sistema → Otimizar Armazenamento**, toque em **Analisar Imagens**. A prévia mede a economia no aparelho, soma os backups de atualização em JSON e indica duplicatas exatas e possíveis imagens sem vínculo. A análise não remove anexos ou backups. Arquivos em Originais permanecem disponíveis para recortes.

1. Revise os grupos ou escolha arquivos individuais. **Comparar** alterna entre a imagem original e a proposta com opção de ampliar. Capas mantêm as dimensões. A compressão JPEG e WebP pode mudar detalhes. Retratos fotográficos podem ser reduzidos a 1.440 px no lado maior.
2. Confira o espaço temporário indicado e toque em **Otimizar Seleção**. Use um aparelho por vez com o Obsidian em primeiro plano. Suspenda outros conversores no mesmo diretório. **Pausar** preserva a etapa na sessão. Após reiniciar o aplicativo, analise novamente. As cópias já gravadas continuam disponíveis.
3. Confira o resultado na Estante. **Desfazer Otimização** restaura as imagens correspondentes. **Liberar Espaço** apaga somente as cópias temporárias verificadas da otimização, após confirmação. A economia líquida aparece depois dessa liberação. Arquivos divergentes ficam protegidos.

A opção automática vem ativa para novas imagens processadas pelo Phantasmagoria. Arquivos copiados por fora entram na análise manual. JPEGs novos podem usar WebP quando o aparelho permite e o fluxo aceita a extensão. A análise retroativa preserva caminhos e formatos. Imagens pequenas, animadas, incompatíveis, protegidas por reversões ou sem ganho suficiente permanecem intactas. PNG exige pixels idênticos após decodificação. A conversão depende dos recursos do aparelho e exige pelo menos 12% de redução.

Para testar com dados sintéticos, use `CHROME=/caminho/do/chromium node tools/testar-830-imagens.cjs main.js phantasmagoria.css` com Playwright.

## 8.2.3 · 28/12/2026 — Vínculos do GitHub Sync

- Se um livro e sua autoria ganharem outros IDs em um aparelho, toque em **Sistema → GitHub Sync → Sincronizar Agora** para revisar o grupo. Confira os títulos e os IDs antes de confirmar. **Voltar** mantém a fila. **Recuperar** permite desfazer o lote.
- A versão preserva o bloqueio para edições incertas, perfis diferentes e vínculos ambíguos. A sincronização automática não decide pela pessoa.

## 8.2.2 · 27/12/2026 — Diagnóstico

- Toque no **robô** em **Sistema → Diagnóstico** para copiar um único pedido com os metadados e as imagens em falta. Cole na conversa do projeto. Para pedir só imagens, escolha o filtro **Imagens**.
- Sem seleção, o pedido inclui as pendências verificáveis da lista visível. Se marcar avisos, só eles entram. Adiados, informações pessoais e conflitos que exigem sua decisão ficam fora. Copiar mantém as fichas intactas.
- **Resolver Tudo** abre a confirmação das correções automáticas, inclusive quando todos os avisos estão marcados. O botão muda para **Resolver Seleção** ao marcar só uma parte ou **Resolver Visíveis** ao filtrar a lista.
- No cabeçalho, os ícones dão acesso a **Testar Funções**, **Exportar** e **Reverificar**, nessa ordem.

## 8.2.1 · 27/12/2026 — Ferramentas do Acervo

- **Exportar Acervo** indica o estado do Sync e lê uma cópia consistente das fichas locais. Projeto e JSON completo incluem IDs permanentes e vínculos com autorias, edições e tags. O TXT inclui autorias e classificação efetiva.
- **Registro Rápido** diferencia fichas confirmadas no GitHub e correções locais no mesmo pedido. Confere duplicatas na confirmação e invalida pedidos desatualizados. O botão Voltar funciona após preparar a correção.
- **Diagnóstico** reavalia consultas de datas após mudanças nas fichas e respeita datas fixadas. Conflitos de aquisição, período de consumo e cronologia de autoria podem ser resolvidos sem bloquear mudanças independentes.
- **Recuperação** preserva a identidade ao desfazer exclusões pelo importador. A troca de versão aguarda o fim das gravações. Veja o [escopo da auditoria](GITHUB-SYNC.md#auditoria-de-integração--821).

## 8.2.0 · 27/12/2026 — Imagens Locais

- Com o [GitHub Sync](GITHUB-SYNC.md) conectado, **Copiar Pedido** prioriza o cadastro e a correção dos metadados pelo repositório. Os pacotes anteriores continuam compatíveis.
- **Sistema → Diagnóstico → Completar Imagens** prepara pedidos de até 20 capas, retratos ou logotipos por vez, respeitando filtros, seleção e adiamentos.
- No **Registro Rápido**, o [JSON de imagens locais](IMPORTAR.md#imagens-locais) encontra a ficha pelo ID permanente, mostra miniaturas e preserva imagens existentes. Confira a seleção, retome pendências e desfaça a última importação no próprio painel.

## 8.1.6 · 27/12/2026 — Afinidades no Modo Manual

- Em **Sistema → Afinidades → Manual**, a régua colorida distribui 100% entre os quatro pesos. A régua azul ajusta a **Influência das Tags** separadamente. Ambas aceitam arraste e teclado e mantêm o traço fino no iPad.
- O valor manual só entra em vigor ao salvar e não interfere na calibração do Automático. Os pesos salvos permanecem iguais.

## 8.1.5 · 27/12/2026 — Afinidade e Diagnóstico Preditivo

- O cálculo por perfil compara combinações de tags e explica sua contribuição em estrelas. Conceitos que sempre ocorrem juntos no treino dividem a influência.
- **Sistema → Afinidades → Manual** ganhou **Influência das Tags**. As configurações anteriores permanecem iguais até salvar uma intensidade acima de zero.
- **Diagnóstico Preditivo → Tags** mostra a cobertura, a calibração, as médias observadas e os resultados com e sem tags. O teste cronológico usa o início de cada narrativa como limite. Novas previsões registram as duas alternativas no dispositivo.

## 8.1.4 · 27/12/2026 — Tags na Barra da Obra

- O ícone **Tags** fica à direita do coração e à esquerda de **Edições** quando esse botão aparece. Ele abre a seleção de tags diretamente na ficha.
- A edição das tags de uma obra salva saiu do formulário **Editar Obra**. Rascunhos anteriores que contêm mudanças de tags ainda podem ser revisados ali até serem salvos ou descartados.

## 8.1.3 · 27/12/2026 — Detalhes das Tags

- O título da tag acomoda sinônimos curtos. **Relações** abre os conceitos vinculados e suas justificativas. Listas extensas de sinônimos ficam nessa janela ou em **Sinônimos** se não houver relações.
- Em **Editar Obra** e **Editar Coleção**, as tags selecionadas ocupam menos espaço. Toque na etiqueta para removê-la do rascunho.
- **Afinidade por Tag** passou para o fim da aba **Afinidade**. A nuvem continua em **Visão Geral**.

## 8.1.2 · 27/12/2026 — Tags nas Estatísticas

- **Visão Geral** reúne a frequência em uma única **Nuvem de Tags**, que acompanha o período de consumo. **Afinidade por Tag** aparece depois de **Afinidade Temática**.
- Ao fechar **Ver Obras**, você volta à janela anterior com a busca e a rolagem preservadas.
- Nas listas por tag, uma serialização inteira aparece em um só card quando todos os volumes têm a tag consultada. Toque no card para abrir a coleção. A atualização preserva as fichas e as classificações.

## 8.1.1 · 27/12/2026 — Tags e Diagnóstico

- A aba superior apresenta todas as tags em uma grade pesquisável. Toque em uma delas para abrir a janela com definição, relações e obras. Ao fechar, a busca e a posição da lista permanecem. A nuvem em Estatísticas abre as conexões em uma janela própria.
- **Editar Obra** e **Editar Coleção** têm uma aba **Tags**. **Salvar** grava o rascunho junto com a ficha. A capitalização dos rótulos acompanha o painel sem reescrever os nomes no catálogo.
- A prévia protege classificações já recebidas por temporada ao reabrir uma proposta antiga de revisão. A classificação por um assistente pode chegar diretamente pelo [GitHub Sync](GITHUB-SYNC.md#tags-no-github-sync--81).
- O Diagnóstico lê os temas manuais dos arquivos atuais de coleções e volumes. Diferenças de ordem e temas automáticos não geram alertas. Uma divergência real permite conferir os volumes antes de aplicar e desfazer a correção.

## 8.1.0 · 27/12/2026 — Motor de Tags

O vocabulário complementa os 19 temas. Os cards continuam iguais. A atualização não instala classificações de exemplo nem altera as fichas. Atualize os dispositivos que compartilham o acervo antes de sincronizar tags.

Abra **Tags → Classificar → Abrir JSON** ou use o [Registro Rápido](IMPORTAR.md#classificação-semântica--81). Reveja o conteúdo, inclusive o filtro **Conferir**. Toque em **Aplicar** e confirme para gravar. Fechar a prévia descarta a seleção. O GitHub Sync automático envia o lote aprovado na próxima sincronização.

### Tags no painel

O ícone de etiquetas entre Cronologia e Estatísticas abre **Tags**. Busque pelo nome, sinônimo ou definição. Toque no conceito para consultar as relações e abrir as obras visíveis. O número ao lado de cada nome indica quantos cards aparecem na janela do perfil exibido, com as edições reunidas. Uma serialização conta como um card se todos os volumes têm a tag. Se a tag é parcial ou a coleção reúne obras independentes, cada obra correspondente tem seu próprio card. O coração inclui o segundo perfil.

- Em **Nova Tag**, escreva uma definição e informe os sinônimos, um por linha. **Adicionar Relação** vincula uma tag mais abrangente ou associada e exige uma justificativa. A hierarquia é opcional.
- **Editar** preserva a identidade e conserva o nome anterior como sinônimo. Em **Fundir**, escolha o conceito que manterá nome e definição e confira o destino antes de confirmar.
- Em **Classificar**, abra o JSON ou cole o conteúdo e toque em **Revisar**. Confira as fichas e o vocabulário. A busca inclui sinônimos e volumes vinculados. **Marcar Filtro** e **Limpar Filtro** alteram a seleção de todos os resultados filtrados, inclusive os que ficam fora da área visível. Confira o total antes de aplicar. A seleção vale para as fichas. O lote incorpora juntos os novos conceitos do pacote.
- **Desfazer** mostra as fichas e os conceitos do último lote semântico reversível. A reversão é conjunta para manter os vínculos. O **Diagnóstico** permite revisar nomes em conflito, referências inválidas e vínculos repetidos após fusões.

Na barra da obra, toque no ícone **Tags** ao lado do coração. Busque pelo nome ou sinônimo, toque nas etiquetas para adicionar ou remover e confirme em **Salvar**. **Fechar** descarta as alterações da janela. Se os conceitos vêm da coleção, toque em **Editar Coleção** para mudar a origem compartilhada. O cadastro de novas obras e o formulário de coleções mantêm a aba **Tags**. Uma coleção pode compartilhar tags ou permitir classificação individual. Na escolha automática, sequências narrativas herdam a classificação da coleção, salvo modo temático individual. As demais coleções mantêm as classificações de cada obra. Uma edição segue a obra principal.

Em séries, **Por Temporada ou Episódio** permite selecionar a série inteira, uma temporada ou um episódio conhecido. A parte usa a seleção superior até receber sua própria lista. Remover todas as tags de uma parte cria uma seleção vazia explícita. **Voltar a Herdar** remove a exceção.

### Nuvem de Tags

Em **Estatísticas → Visão Geral**, a nuvem fica depois de **Temas · Concluídas**. O tamanho indica quantas narrativas distintas tiveram atividade de consumo no período selecionado. Releituras, volumes e edições da mesma narrativa contam uma vez por tag. A nuvem respeita os filtros de perfil, mídia e temas e só aparece quando há resultados.

Toque em uma palavra para ver a definição, a frequência e **Ver Obras**. Uma conexão abre as obras com as duas tags no período. O ícone de lista dá acesso a todas as tags do recorte, inclusive as que não couberam na nuvem. Busque por nome ou sinônimo. Ao fechar uma lista de obras, a janela que a abriu permanece no lugar.

### Afinidade por Tag

Em **Estatísticas → Afinidade**, no fim da aba, após **Afinidade Autoral**, procure a tag pelo nome ou por um sinônimo. A pontuação é a média das previsões oficiais por narrativa, com o mesmo peso para cada narrativa. As amostras e a média de avaliações vêm do histórico de cada perfil. Toque na pontuação para consultar as obras.

**Automático.** O modelo de base estima a nota. A correção das tags aprende com a parte das avaliações que os fatores estruturais não explicaram. Cada perfil tem sua própria calibração. Abra os detalhes da afinidade para consultar a parcela atribuída a cada tag ou o motivo de a previsão ter ficado igual.

**Manual.** Em **Influência das Tags**, 0% conserva o cálculo manual anterior e 100% aplica toda a correção regularizada. Por exemplo, uma correção de +0,30 estrela com influência de 50% acrescenta +0,15 antes do limite da escala. A intensidade é independente dos quatro pesos de base, começa em 0% e fica no dispositivo. Toque em **Salvar**. Restaurar os padrões também zera a intensidade.

**Evidência.** Só contam os IDs canônicos diretos ou herdados. Fusões redirecionam a identidade. Sinônimos, hierarquias e associações não ampliam o conjunto. Cada conceito precisa ocorrer em ao menos duas narrativas e acumular uma unidade de evidência. Volumes contribuem na proporção em que a tag aparece e edições contam uma vez. Conceitos com incidência idêntica no treino ocupam uma única posição estatística, sem alterar o vocabulário.

O peso de cada componente é o quadrado da interseção dividida pela união dos conjuntos de conceitos sustentados (índice de Jaccard ao quadrado), dividido pela quantidade de componentes avaliados da narrativa. Os resíduos ponderados são divididos pela soma dos pesos mais uma unidade neutra. Cada narrativa contribui no máximo uma vez. As tags coincidentes dividem as parcelas, ajustadas ao limite final da nota. Uma obra já avaliada fica fora do próprio treino e da calibração com toda a sua sequência.

**Calibração.** A partir de dez narrativas, o Automático separa cinco partições. Para cada estimador usa previsões fora do treino, sem preferências atuais nem recência. A mediana ponderada das correções ajusta a intensidade de 0% a 100%. O ganho é calculado com notas limitadas à escala de 0 a 5. A intensidade volta a zero se o ganho médio não supera um erro padrão pareado ou se menos de três partições melhoram.

**Diagnóstico Preditivo → Tags.** Escolha o perfil e execute a validação. Os dois testes comparam o mesmo motor com e sem a correção e respeitam o modo salvo. Usam os metadados atuais e omitem favoritos e preferências declaradas. No teste por amostras, cinco repetições de cinco partições contam cada narrativa uma única vez na comparação dos erros médios. No cronológico, até 48 narrativas são previstas com ao menos cinco amostras completas encerradas antes da primeira avaliação do alvo, sem casos do mesmo dia. A medição retrospectiva é uma estimativa. As **Previsões Reais** só comparam pares gravados antes de receber a nota a partir da 8.1.5. O histórico anterior fica intacto. O resumo JSON contém os resultados agregados e o relatório completo usa códigos de tags próprios do perfil.

No GitHub Sync, `components.semantic810` indica o efeito líquido em estrelas apenas quando utilizado. Nesse caso, `algorithm` é `8.1`. Sem ajuste, o resultado conserva o formato 6.0. O vocabulário pode evoluir sem alterar os pesos manuais. Testes sintéticos em `tools/testar-815-afinidade.cjs`, `tools/testar-815-manual.cjs` e `tools/testar-815-diagnostico.cjs`.

### Sincronização e recuperação

O vocabulário e os vínculos são [sincronizados por ID](GITHUB-SYNC.md#tags-no-github-sync--81). A exportação privada continua em `phantasmagoria/index/2`. Quando há vocabulário, `semantic.concepts` e `semantic.rows` guardam o registro e as ligações diretas por colunas, com a referência de importação e o ID remoto.

**Desfazer** cobre o último lote disponível, inclusive depois de reiniciar o painel. Se uma sincronização trouxer outra alteração, confira a ordem de recuperação no Diagnóstico. Fichas movidas, vínculos posteriores incompatíveis ou novas referências a conceitos que seriam removidos exigem revisão. O envio de uma reversão preserva o histórico do Git. Em aparelhos móveis, mantenha o Obsidian ativo durante a gravação e reabra o painel se o sistema o suspender.

Para validar o núcleo instalado, use os testes `tools/testar-810-*.cjs` com o caminho de `main.js`. O teste visual usa Playwright e aceita a folha de estilos como segundo argumento. Os testes de transporte e reversão usam arquivos fictícios e Git em memória.

## 8.0.2 · 27/12/2026 — Verificação dos arquivos do GitHub Sync

A leitura e a escrita agora conferem os arquivos com o mesmo formato de identificação usado pelo Git. A versão anterior podia recusar um arquivo íntegro com a mensagem “Conteúdo divergente da revisão Git”.

Se a primeira sincronização parou com essa mensagem, atualize, reinicie o Obsidian e toque em **GitHub Sync → Sincronizar Agora**. Mantenha o token configurado. O teste de transporte usa o próprio Git para identificar os arquivos e verifica se uma alteração indevida interrompe o envio antes do commit.

## 8.0.1 · 27/12/2026 — GitHub Sync nas configurações

O GitHub Sync fica no fim de **Sistema**, depois de **Documentação**. Na primeira conexão, cole o token diretamente na seção. Depois, a data da última sincronização e a opção **Automática** ficam acima de **Sincronizar Agora**, **Verificar Conexão** e **Gerenciar Acesso**. Para trocar o token ou desconectar, abra **Gerenciar Acesso**.

O atalho para o Diagnóstico aparece quando há pendências. **Recuperar** abre uma prévia quando existe um lote que pode ser desfeito.

## 8.0.0 · 27/12/2026 — GitHub Sync

Em **Sistema → GitHub Sync**, conecte a conta e escolha a sincronização manual ou automática. O painel usa `sync/` em `main` para os metadados do catálogo, os perfis culturais e as afinidades calculadas. Esses dados ficam públicos. Comentários, resenhas, anotações, imagens, referências de imagem e credenciais permanecem no aparelho.

O Diagnóstico permite comparar e resolver divergências por campo ou em lote. Uma exclusão exige marca explícita no GitHub. A fila persiste no aparelho e retoma depois de uma interrupção. No iPad, reabra o Obsidian para retomar uma sessão suspensa.

[Configuração, consulta, edição remota e recuperação](GITHUB-SYNC.md) · [Registro Rápido](IMPORTAR.md)

O roadmap 8.x tem duas etapas. O GitHub Sync abre a 8.0 e o Motor de Tags virá na segunda etapa, com a auditoria semântica e a calibração do algoritmo.

## 7.0.7 · 27/12/2026 — Títulos ao folhear coleções

Na Estante e em Coleções, passe o mouse sobre uma coleção para ver o título da primeira obra em destaque. O nome da coleção desaparece suavemente, o título acompanha as próximas capas e o nome original retorna quando você tira o mouse. O clique continua abrindo a coleção.

Os volumes de mangás e quadrinhos serializados mantêm o nome da série. Obras independentes de quadrinhos e filmes de uma saga mostram o título de cada obra. Uma capa própria da coleção mantém o nome do grupo enquanto estiver na frente. Toque, movimento reduzido e Folhear Capas desativado mantêm o nome da coleção.

## 7.0.6 · 27/12/2026 — Título da edição em destaque

Na Estante, o título do cartão acompanha a capa ao folhear as edições com o mouse. Ao sair do cartão, a capa e o título iniciais voltam juntos. A prévia não grava uma nova preferência. Coleções, inclusive as de LEGO e Figures, conservam o nome do grupo.

## 7.0.5 · 27/12/2026 — Pilhas de colecionáveis

A Estante e a aba Coleções mostram a imagem principal de LEGO e Figures com até duas imagens menores atrás. Ao passar o mouse, os itens se alternam na frente da pilha. Ao retirar o ponteiro, a composição original retorna. Com toque, movimento reduzido ou Folhear Capas desativado, a pilha permanece visível em repouso.

Os testes em `tools/testar-705-regressao.cjs` e `tools/testar-705-capas.cjs` verificam as camadas visíveis com imagens sintéticas. O segundo usa Playwright e Chromium.

## 7.0.4 · 27/12/2026 — Capa favorita e paginação

Toque no cartão de uma edição na ficha ou em Gerenciar Edições para salvar a capa favorita. Capa Automática reativa a seleção pelo painel. A abertura da ficha e os filtros preservam a preferência. As ações da obra e da edição ficam em grupos separados.

A ficha exibe o total de páginas cadastrado mesmo sem uma posição individual. Quando a conclusão inclui mais de uma edição, cada uma mostra o próprio total. Progresso parcial de outra edição não é transferido. A exibição preserva o histórico e as estatísticas.

## 7.0.3 · 27/12/2026 — Edições na ficha

Em impressos sem vínculo, use o ícone de camadas da barra superior para vincular uma edição ou cadastrar outra. Nas obras vinculadas, toque na miniatura para alternar entre edições. O ícone à direita da divisória Edições abre o gerenciamento, com os detalhes de cada edição, as leituras e as ações de vínculo.

## 7.0.2 · 27/12/2026 — Edições e colecionáveis

- Na ficha de um impresso, toque em Edições (ícone de camadas em telas estreitas). Busque outra edição do mesmo perfil e formato por título, autoria, ISBN ou editora. Selecione a ficha, compare A e B, revise o vínculo e confirme. Para exemplares novos, escolha Nova edição.
- Nas obras vinculadas, escolha a capa na seção Edições. Vincular permite acrescentar outro exemplar, Leituras mostra a participação de cada edição e Gerenciar permite editar, escolher a capa ou desvincular.
- A Estante usa o mesmo leque para edições e coleções. Os controles Agrupar edições e Folhear capas ficam em Sistema → Preferências → Estante. O botão de agrupar coleções continua na busca.
- LEGO e Figures passam a alternar as imagens disponíveis com o mouse na Estante e em Coleções, preservando transparência. Toque e movimento reduzido mantêm a apresentação estática.

## 7.0.1 · 27/12/2026 — Capas na Estante

O baralho move a capa inteira junto com a sombra e traz a próxima para a frente durante a troca. Removidos o contorno interno das capas agrupadas e o contador sobre a arte. A quantidade continua disponível na descrição de acessibilidade. A atualização preserva os vínculos e as fichas.

## 7.0.0 · 27/12/2026 — Obras e edições

Na ficha de um impresso, abra **Edições** para vincular exemplares ou adicionar uma edição. Confira a autoria, o conteúdo e o volume. Use coleções para obras diferentes de uma série. O Diagnóstico sugere possíveis edições da mesma obra e permite revisar divergências antes de gravar. A atualização preserva as fichas existentes e não faz vínculos automáticos.

- A Estante mostra edições empilhadas e coleções em leque. Os filtros determinam quais capas participam. Com um único resultado, aparece a ficha individual. A capa representativa pode ser fixada sem mudar o histórico.
- Passe o mouse sobre a pilha para percorrer as capas. Com toque ou movimento reduzido, abra a ficha para escolher a edição.
- A obra compartilha avaliação, resenha, histórico e afinidade. Cada edição conserva seus dados editoriais, capa, posse e paginação. Uma troca de edição durante a leitura preserva a sessão. Registre uma releitura apenas quando houver outra experiência.
- A primeira ficha guarda a identidade e o histórico compartilhado. Para separá-la, use a desvinculação pelo painel. Evite excluir arquivos vinculados por fora do Obsidian. Em caso de sincronização incompleta, aguarde os demais arquivos e confira o Diagnóstico.

Atualize todos os dispositivos antes de editar vínculos. A distribuição usa o pacote incremental de 6.1.2 para 7.0.0. Testes com dados fictícios em `tools/testar-700-regressao.cjs` e `tools/testar-700-capas.cjs` (Playwright e Chromium). Passe o caminho de main.js como argumento.

## 6.1.2 · 26/12/2026 — Coleções filtradas na Estante

Cada obra precisa atender aos filtros simultaneamente. Um único resultado abre a ficha da obra. Com o agrupamento ligado, dois ou mais resultados da mesma coleção formam um cartão com as capas e os indicadores das obras visíveis. O cartão abre a coleção completa. Em dia continua sendo uma situação da coleção.

Teste com `node tools/testar-612-regressao.cjs caminho/main.js`.

## 6.1.1 · 26/12/2026 — Diagnóstico Preditivo compacto

Resumo abre nos indicadores. Temas usa a paleta do acervo, mantém os sinais de preferência e divide listas longas de outros temas em duas colunas quando há espaço. Histórico mostra o ano na mesma grade das métricas. Setas aparecem apenas com mais de um ano disponível.

## 6.1.0 · 26/12/2026 — Diagnóstico Preditivo unificado

Executar Validação reúne os dois testes. Resumo compara as métricas lado a lado. Desempenho, Temas e Histórico separam as tabelas. O botão de ajuda abre a busca por campo. O cálculo e os dados da versão 6.0.0 estão preservados.

### Primeiro uso

**Executar Validação** — Roda os dois testes do perfil escolhido. Os resultados ficam juntos até fechar a janela. Repetir a análise não treina o motor nem altera notas.

**Resumo** — Acompanhe primeiro as previsões reais. Use as simulações para investigar o que o motor consegue aprender do histórico. Cada teste responde a uma pergunta diferente.

**Desempenho** — Compare motores, veja recortes, examine erros e consulte a referência histórica. Temas e Histórico ficam disponíveis mesmo antes de executar a validação.

### Previsões reais

**Motor ativo** — É o método usado pelo perfil. Manual usa os pesos escolhidos. As simulações comparam alternativas automáticas, inclusive quando o perfil está em Manual.

**Previsões validadas** — Uma previsão existia antes da primeira nota local daquela obra ou sequência. Notas importadas retroativamente não contam. Poucos casos ainda dizem pouco sobre o desempenho futuro.

**Erro prospectivo** — Média da distância entre a nota prevista antes da avaliação e a nota dada, em estrelas. Zero seria perfeito. Não é uma porcentagem. Inclui as previsões de motores anteriores.

**Histórico anual** — O ano é o da avaliação. O resumo usa o valor registrado na época. A comparação entre motores exige que todos os seis tenham feito previsão para o mesmo caso. Uma validação pode aparecer só no resumo.

### Cobertura

**Fichas avaliadas** — Obras com nota elegível, incluindo volumes separados. Obras futuras e colecionáveis ficam de fora.

**Amostras independentes** — Uma obra avulsa ou uma sequência conta uma vez. Antologias e coleções de obras independentes mantêm as avaliações separadas.

**Sem data e datas parciais** — Sem data indica que nenhum componente avaliado tem data utilizável. Em datas parciais, só alguns têm. Ambos entram no teste por amostras. Datas atribuídas podem limitar a leitura cronológica.

**Sem temas e sem autoria** — Número de fichas avaliadas sem essas informações. Zero indica cobertura completa. Um traço nas tabelas significa que falta evidência para calcular o campo.

### Testes e métricas

**Por amostras** — Esconde grupos inteiros e tenta prever suas notas. Faz cinco divisões em cinco repetições. N conta cada amostra uma vez. Recortes e erros usam a primeira repetição completa.

**Cronológico** — Tenta prever até 48 casos datados, treinando só com avaliações de dias anteriores. Exige ao menos cinco amostras anteriores a cada alvo. Os dois testes podem incluir a mesma obra.

**Erro absoluto médio** — Distância média em estrelas. Um erro de 0.62 equivale a pouco mais de meia estrela. Menor é melhor.

**Erro até 0.5** — Parcela das previsões que ficaram no máximo meia estrela acima ou abaixo da nota real. Maior é melhor.

**Ranking · AUC** — Chance de ordenar uma avaliação alta à frente de outra abaixo do corte. Empates valem metade. 50% equivale ao acaso. O corte interno é 4.25, exibido como 4.3. Uma única classe não permite cálculo.

**Top 20%** — Entre as obras no quinto mais recomendado, quantas receberam nota alta. Empates na fronteira são ponderados. Compare com a frequência de notas altas no próprio acervo.

**Viés** — Previsão menos nota real, em média. Positivo indica otimismo e negativo indica subestimação. Erros em sentidos opostos podem se cancelar.

**Variação e intervalo** — A faixa entre repetições mostra o menor e o maior erro médio. O intervalo de 95% é uma aproximação para o erro médio com pelo menos dez amostras. Não é um intervalo de nota para uma obra.

### Desempenho

**Motores** — Compara as mesmas amostras com preferências atuais. Sem preferências retira as declarações atuais do motor automático em análise. As simulações podem refletir informações conhecidas depois da leitura ou sessão.

**Adaptativo, Autoral e Contextual** — O Adaptativo usa o interesse declarado para ordenar. O Autoral preserva o bônus de autoria sem bônus temático explícito. O Contextual testa também esse bônus calibrado na nota.

**Estrutural, Híbrido e Similaridade** — O Estrutural aprende padrões. O Híbrido combina esses padrões com obras semelhantes. Similaridade dá mais peso às obras próximas.

**Recortes** — N é o tamanho do grupo. Mídia separa formatos. Faixa usa a nota prevista arredondada. Confiança reflete a quantidade e a proximidade das evidências. Uma sequência com várias mídias pode aparecer em mais de um grupo.

**Risco de nota baixa** — Chance estimada de nota até 2.5. A coluna Real ≤ 2.5 mostra a proporção observada naquele grupo de risco. Isso é diferente da faixa Baixa de afinidade, que vai até 3.4.

**Erros** — Mostra diferenças de pelo menos uma estrela, com previsão e nota real. Exibe até seis títulos por direção. Investigue padrões em várias obras antes de alterar preferências.

**Referência** — Comparação histórica do Híbrido, Estrutural, Clássico e Média do treino sem preferências declaradas atuais. Acerto ≥ 4.3 mede quantas previsões altas realmente atingiram o corte. Previsões ≥ 4.3 é o total previsto nessa faixa.

### Temas

**Preferência** — Favorito e Evitado são escolhas do perfil. Curto e Longo são indicadores automáticos de extensão. Cada amostra pode ter vários temas.

**N, média e desvio** — Quantidade de amostras com o tema, média de suas notas e dispersão em estrelas. Desvio pequeno indica notas mais parecidas. Uma média alta com poucos exemplos é incerta.

**Influência** — Coeficiente da preferência declarada. Não representa estrelas somadas à obra. Um traço indica preferência não declarada. Zero indica influência calibrada nula ou muito pequena. Um tema ainda pode influenciar o modelo pelo histórico.

**Validações por tema** — Casos anteriores em que foi possível medir a contribuição temática do Contextual. Não equivale ao total de amostras com esse tema.

### Cópia e exportação

**Copiar JSON** — Copia o resumo para colar no projeto. Se necessário, calcula os dois testes antes de copiar.

**Ícone de cópia** — Copia o diagnóstico completo, incluindo amostras e resultados individuais do perfil selecionado.

**Exportar JSON** — Salva o relatório completo em Sistema/Exportações no vault. Os dados são pessoais mesmo com identificadores anônimos.

## 6.0.0 · 26/12/2026 — Afinidade e avaliação anual

O Diagnóstico Preditivo acompanha seis motores por perfil. As previsões e características narrativas ficam no vault. Preserve as configurações do plugin no backup. A atualização mantém os registros antigos, os pesos manuais, as faixas e os formatos de importação.

## Afinidade · 6.0.0

Em Automático, o Adaptativo começa com o histórico do perfil e combina mídia, temas, autoria, interesses recentes e obras semelhantes. Uma sequência tem o peso de uma amostra. O bônus de autoria favorita continua na previsão. A preferência explícita por um tema atua na ordem de recomendação, com influência moderada pela média, quantidade, dispersão e validações anteriores. A nota do selo estima satisfação. A faixa Moderada começa em 3.5. Manual preserva os pesos e o cálculo estrutural.

Em Comprar, o risco estimado de nota até 2.5 pode reduzir a prioridade sem modificar a nota prevista. O cálculo utiliza a frequência de rejeição entre amostras semelhantes com ajuste pela frequência geral do perfil. Antes de oito amostras, não há estimativa. A probabilidade é experimental. Uma diferença de prioridade não bloqueia a compra nem altera o acervo.

Em Detalhes da afinidade → Características narrativas, indique apenas traços conhecidos. Cada eixo é opcional e pode voltar a Não informado. As seleções ficam nas preferências locais por perfil e obra, separadas dos temas. Adaptativo e Contextual exigem ao menos três amostras em cada polo para aplicar uma correção. As interações por mídia e combinação exigem exemplos em conjunto e em contraste.

### Diagnóstico Preditivo

Por Amostras faz cinco repetições de cinco divisões, mantendo uma sequência inteira no mesmo grupo. O painel mostra a média das repetições. Recortes e Erros usam a primeira divisão completa. Cronológico treina apenas com amostras datadas anteriores a cada alvo, até 48 alvos após pelo menos cinco amostras anteriores. Datas atribuídas ou aproximadas podem limitar a interpretação cronológica.

Motores compara seis opções automáticas nas mesmas amostras. Sem preferências usa a mesma opção automática sem declarações atuais. Preferências e características atuais podem refletir conhecimento posterior à avaliação. As comparações são exploratórias. Referência preserva a comparação histórica, com Híbrido, Estrutural, Clássico e Média. Manual continua disponível e suas previsões reais entram no histórico quando usado.

Adaptativo separa o interesse declarado da satisfação. Autoral combina o histórico híbrido e o bônus de autoria, sem reforço explícito dos temas. Contextual testa ainda uma contribuição temática calibrada na nota. Estrutural, Híbrido e Similaridade preservam as três alternativas anteriores.

Erro é a distância média em estrelas. Viés positivo indica otimismo. Os intervalos de 95% são aproximações para o erro médio a partir de dez amostras e não incluem toda a incerteza de treino. AUC compara a ordem de avaliações de pelo menos 4.25 com as demais. Top 20% mede a proporção dessas notas no quinto mais recomendado. Recortes separa mídia, faixa, confiança e risco. Erros mostra diferenças de pelo menos uma estrela.

### Revisão anual

No Diagnóstico Preditivo, abra Histórico e selecione o ano desejado. A lista aparece após a primeira validação daquele ano. Uma previsão precisa existir antes de uma avaliação local. O ano corresponde à data da avaliação. Importações retroativas e novas notas da mesma sequência não geram evidências independentes. A última previsão elegível permanece disponível se a obra for concluída antes da avaliação. As validações anteriores continuam no histórico e apenas amostras com os seis resultados entram na comparação conjunta.

Uma alternativa pode substituir o motor automático após pelo menos 36 resultados comparáveis e melhora tanto nos dados de seleção quanto nos de confirmação. A janela de escolha considera até 120 resultados. O histórico validado permanece disponível por ano, sem o antigo corte de 360. Inclua os dados do plugin no backup do vault. Copiar JSON gera o resumo. O ícone copia o diagnóstico completo e Exportar JSON salva o arquivo local.

Em Adiadas, leia de cima para baixo em cada coluna. O número de colunas acompanha o espaço e o tamanho da lista.

A suíte de regressão usa dados sintéticos. Execute `node tools/testar-600-regressao.cjs CAMINHO_DO_MAIN_JS` com o arquivo da versão 6.0.0 e a suíte histórica de apoio no mesmo diretório de testes.

## 5.8.9 · 26/12/2026 — Afinidade e adiadas

- Notas exibidas de 3.5 e 3.6 passam para Moderada. As cores das faixas, as previsões, a ordem e os pesos permanecem iguais.
- Adiadas ajusta de uma a três colunas ao tamanho da lista e da tela em Continuar, Comprar e Lançamentos. As datas e as ações individuais continuam em cada linha. Reativar Todas fica fora da área de rolagem.

## 5.8.8 · 26/12/2026 — Diagnóstico Preditivo

- Copiar JSON volta a copiar o resumo das validações para colar no projeto. O ícone à direita copia o diagnóstico completo com as amostras individuais. A confirmação identifica o conteúdo copiado.
- Exportar JSON salva o diagnóstico completo no vault. As faixas e o cálculo de afinidade permanecem iguais.

## 5.8.7 · 26/12/2026 — Atividade

- Atividade e Visão Geral usam a mesma contagem de páginas. A contagem de episódios considera o primeiro progresso conhecido, marcações avulsas e avanços por temporada. O progresso anterior ao intervalo serve de base para evitar duplicações.
- O calendário mensal ocupa uma faixa de dias ou duas linhas em telas estreitas. A legenda mantém as cores por mídia. Foram removidas as duas explicações abaixo do calendário e dos indicadores.

## 5.8.6 · 26/12/2026 — Páginas lidas

- Visão Geral mostra o total abaixo do Calendário de Consumo, com subtotais coloridos e uma barra proporcional para livros, mangás e quadrinhos. Inclui progresso parcial e leituras concluídas com extensão conhecida. Revisitas marcadas após uma conclusão iniciam nova contagem. Com filtro de período, entram os avanços datados no intervalo.
- Diagnóstico Preditivo usa um ícone neutro para Copiar Resumo à direita de Copiar Completo.

## 5.8.5 · 26/12/2026 — Diagnóstico Preditivo

- Amostras Sem Data, Obras Sem Temas e Obras Sem Autoria dividem uma linha. Datas Parciais aparece acima quando necessário.
- O ícone de copiar envia o resumo em JSON à área de transferência. Copiar Completo inclui amostras e resultados individuais. Exportar JSON salva o mesmo relatório detalhado em Sistema/Exportações.

## 5.8.4 · 26/12/2026 — Diagnóstico Preditivo

Os dois diagnósticos, a documentação e os pedidos de importação usam a versão do plugin em execução. A comparação retrospectiva mostra Híbrido, Estrutural, Clássico e Média. A lista de maiores erros identifica o modelo híbrido. Os cálculos e o contrato do JSON permanecem iguais. No JSON, version identifica o plugin e engine identifica a geração do motor.

## 5.8.3 · 26/12/2026 — Espaçamento do PDF

O PDF do Recomendado acomoda até 14 obras na primeira página e 15 nas seguintes quando há uma mídia por página e cada título e autoria ocupam uma linha cada. Títulos longos continuam quebrando a linha. As afinidades permanecem separadas.

## 5.8.2 · 26/12/2026 — Afinidade no Início

- O seletor de mídias do Oráculo, Continuar, Comprar e Lançamentos permite combinar Muito Alta, Alta, Moderada e Baixa. As faixas usam a mesma pontuação do Recomendado.
- A contagem acompanha a seleção, inclusive os temas ativos. Aplicar guarda os filtros de cada seção separadamente. Todas limpa apenas a seleção de afinidade.
- No Oráculo, as pendentes têm prioridade entre as obras que atendem aos filtros. Em Comprar, uma sugestão isolada também aparece quando há filtro de afinidade.
- LEGO e Figures continuam disponíveis em Todas, sem receber uma afinidade cultural.

## 5.8.1 · 26/12/2026 — Paginação do PDF

Na lista copiável e no PDF, Comprar e Consumir aparecem apenas para formatos adquiríveis. Cada faixa de afinidade começa em uma nova página e pode continuar nas seguintes. Phantasmagoria aparece em todas as páginas. O título Recomendado e sua menção no rodapé ficam apenas na primeira página.

## 5.8.0 · 26/12/2026 — Exportar Recomendado

O ícone de exportação à esquerda de Buscar Obra ou Autoria abre a prévia da seleção. Ela inclui todos os resultados da busca e dos filtros de mídia, temas, ação e afinidade, mesmo antes de abrir Ver Mais.

- Copiar Lista envia a lista formatada para a área de transferência. Se o acesso estiver bloqueado, copie a prévia selecionada.
- Salvar PDF gera um documento A4 em Sistema/Exportações, com data e hora no nome. Cada exportação preserva as anteriores.
- As faixas Muito Alta, Alta, Moderada e Baixa aparecem por extenso. Dentro de cada faixa, as obras são separadas por mídia e ordenadas por afinidade decrescente, com o desempate do painel. A lista inclui título, autoria disponível e ação. Pontuações, caminhos de fichas e históricos ficam fora da exportação.

## 5.7.5 · 26/12/2026 — Estante

- Nos cards agrupados de LEGO e Figures, a barra mantém as cores e exibe apenas a contagem e o percentual abaixo dela. A descrição para leitores de tela continua completa.

## 5.7.4 · 26/12/2026 — Pilhas de colecionáveis

- Estante e Coleções voltam a exibir a pilha de LEGO e Figures. Até duas imagens ficam atrás do produto principal, com transparência e sem moldura adicional.
- Para refazer um recorte com fundo escuro, use Editar Obra → Recortar e salve a partir do original transparente.

## 5.7.3 · 26/12/2026 — Comprar e recortes transparentes

- Comprar reserva no máximo uma vaga para LEGO e uma para Figures, inclusive em Ver Mais e com os dois perfis ativos. Filtros, adiamentos e rodízio continuam valendo. A Wishlist completa permanece na Estante.
- Recortar preserva a transparência das capas em PNG. Fundo Desfocado continua disponível. Para corrigir um recorte antigo, abra Recortar e salve novamente a partir do original preservado. Sem original transparente, reimporte a imagem.

## 5.7.2 · 26/12/2026 — Apresentação e rodízio em Outros

- LEGO e Figures usam a borda da Estante. A imagem preserva a proporção e a transparência. O painel mede margens transparentes na exibição, sem modificar a capa. Se a leitura dos pixels estiver indisponível, mantém a imagem inteira. Fundos opacos permanecem opacos.
- Os cards individuais usam os controles de compra e favorito existentes. Peças e posse continuam na ficha, sem duplicação no rodapé. O editor reúne Código de Produto, publicação e capa na coluna de edição.
- A barra de Acervo mostra a fração adquirida em coleções de produtos. Azul indica nenhum item, verde-água indica parte do conjunto e verde indica todos os itens. Os percentuais da Estante acompanham a cor da situação.
- Comprar respeita as prioridades culturais e intercala produtos das listas de desejos. Se houver outras sugestões suficientes, os seis primeiros espaços recebem até dois produtos, um por linha. Sem alternativas, os demais produtos continuam disponíveis. Favoritos, notas e posse influenciam o rodízio dentro de cada perfil. Não há temas ou consumo novos.
- Sem migração de fichas ou mudanças nos contratos de importação. Testes com dados fictícios em tools/testar-572-regressao.cjs.

## 5.7.1 · 26/12/2026 — Inteligência de Compra

- Comprar oferece os links cadastrados no mesmo menu. A Amazon Brasil usa o anúncio direto, o ASIN confirmado ou a busca contextual. Em jogos, o link manual da Steam continua prioritário.
- LEGO busca pelo número do set. Figures combina fabricante, código e título ou usa a coleção na falta de código. Fichas existentes recebem a busca atualizada sem migração.
- Cadastro, edição aditiva, Corrigir Fichas e índice privado aceitam `asin` e `shopLinks639` nas mídias com acervo. [Regras e exemplos](IMPORTAR-REFERENCIA.md#links-de-compra).
- Sem propriedades novas, consultas em massa ou mudança de dados por ocasião da instalação.

## 5.7.0 · 26/12/2026 — LEGO e Figures em Outros

- O Registro Rápido e a Estante usam os formatos LEGO e Figures. O fabricante é uma empresa vinculada. Busque pelo Código de Produto e ordene os sets por quantidade de peças.
- Use Tenho, Wishlist, Comprar, Lançamentos, favoritos, coleções e notas opcionais. A aquisição não inicia consumo. Os produtos ficam fora das sugestões por afinidade e das métricas de consumo.
- Importação, edição pessoal, Correção Direcionada, Diagnóstico e exportação reconhecem os novos formatos. Consulte [os exemplos](IMPORTAR-REFERENCIA.md#lego-e-figures).
- Atualização sem migração de fichas. Os cadastros genéricos em Outros continuam como estão.

## 5.6.5 · 26/12/2026 — Progresso das consultas de lançamento

- Para impressos e filmes, uma resposta válida sem data segura encerra a pesquisa da ficha mesmo quando outro catálogo falha. Os critérios de edição e estreia brasileira continuam valendo.
- Se todas as fontes falharem, a consulta repete falhas temporárias automaticamente. Erros permanentes ficam como indisponíveis, sem receber confirmação. Retomar consulta as pendências.
- O painel indica a tentativa em andamento e evita gravar repetidamente a mesma falha.

## 5.6.4 · 26/12/2026 — Recuperação de datas e contadores

- O Diagnóstico exibe os totais sem identificação ou data segura junto ao título de cada consulta. O aviso passa para baixo do título quando faltar espaço.
- Em Lançamentos, Restaurar data anterior compara os resultados bibliográficos do cache antigo com a ficha atual. Exige ISBN único, identificação compatível e coincidência com a sugestão antiga. O cache documenta uma sugestão, por isso confira a prévia antes de confirmar. Resultados ausentes, ambíguos ou sem data anterior não geram uma restauração.
- Para corrigir em lote, selecione as fichas e use Resolver Seleção. Para reverter o último lote use Registro Rápido → Desfazer Última Importação. Fazer uma nova alteração em lote substitui o registro de desfazer anterior.
- Testes em tools/testar-564-regressao.cjs com fichas sintéticas, seleção, edição posterior, duplicatas e reversão.

## 5.6.3 · 26/12/2026 — Data da edição cadastrada

- Para impressos com ISBN, o Diagnóstico ignora sugestões de datas incompatíveis com o período histórico da edição. Uma ficha com mês e ano só pode ganhar um dia dentro daquele mês. Mudanças de previsão precisam de evidência da editora para a edição cadastrada.
- O Diagnóstico descarta resultados de datas de impressos do cache anterior. Reverificar remove esses avisos sem alterar fichas. A busca de capas deixa de copiar o ano de primeira publicação.
- Testes em tools/testar-563-regressao.cjs cobrem ISBN, editora, volume, idioma, paginação, calendário, cache e capas.

## 5.6.2 · 26/12/2026 — Alertas de datas

- O cabeçalho reúne título, atalhos e fonte. As datas ficam em linha própria. Em telas estreitas, as decisões ficam juntas abaixo da comparação.
- Datas passadas conflitantes aparecem como divergências. Para impressos com ISBN, mudanças entre anos passados diferentes exigem revisão da edição e ficam fora da resolução automática em lote. O refinamento de uma data dentro do mesmo período continua disponível.
- Testes em tools/testar-562-regressao.cjs incluem a estrutura dos cartões, comparação de anos e preservação das fichas.

## 5.6.1 · 26/12/2026 — Manter minha data

- No Diagnóstico, use Manter minha data quando o valor da ficha estiver correto. O painel guarda a decisão por ficha, campo, data atual e sugestão. Se houver várias divergências, cada data existente pode ser mantida separadamente. A escolha vale para lançamentos, temporadas, episódios, pessoas e estúdios.
- A ficha permanece intacta. Datas Mantidas permite desfazer a escolha enquanto a divergência estiver presente. Uma proposta diferente pode voltar a aparecer.
- Para impressos com ISBN, o Diagnóstico descarta datas menos precisas e impede que uma data passada de um agregador substitua uma previsão futura. O filtro também vale para resultados anteriores em cache.
- Regressão em tools/testar-561-regressao.cjs inclui falha de gravação, confirmação, desfazer, nova sugestão e isolamento entre fichas e campos.

## 5.6.0 · 26/12/2026 — Diagnóstico contínuo

- Fechar a janela do Diagnóstico mantém Data de Autores e Datas de Lançamento em execução. Reabra para acompanhar o progresso ou pausar cada consulta. O sistema operacional pode limitar o trabalho em segundo plano.
- A fila avança sem espera fixa entre lançamentos ou lotes de autoria. As requisições respeitam os limites de cada fonte. Falhas temporárias de lançamento voltam ao fim da fila sem bloquear toda a mídia. Uma resposta sem data segura preserva a ficha e encerra aquela busca.
- Regressão em tools/testar-560-regressao.cjs com janela fechada durante as duas consultas, 542 lançamentos simulados e bloqueio temporário sem reter outras obras da mesma mídia.

## 5.5.9 · 26/12/2026 — Diagnóstico em segundo plano

- Data de Autores e Datas de Lançamento continuam com a janela minimizada. As filas preservam respostas em trânsito, pausas manuais, retomada após desconexão e intervalos das fontes.
- O sistema pode limitar ou suspender o processamento em segundo plano. Mantenha o Obsidian aberto e o computador ativo para a consulta prosseguir.
- Testes em tools/testar-559-regressao.cjs simulam a janela oculta durante consultas simultâneas, respostas atrasadas, falhas e pausa manual.

## 5.5.8 · 26/12/2026 — Consultas e participações em coleções

- Data de Autores e Datas de Lançamento continuam sob demanda. Uma vez iniciadas, repetem falhas sem limite de tentativas, com contagem regressiva e espera crescente de até 15 minutos entre tentativas. Prazos maiores informados pelas fontes prevalecem. Uma fonte indisponível pode manter a consulta em andamento. Resposta sem identificação ou data segura conta como verificada e preserva a ficha.
- Pausar interrompe somente a fila escolhida até Retomar. Ao reabrir no mesmo dispositivo, o painel usa o armazenamento local disponível para recuperar rodadas ativas. Abrir o Diagnóstico continua sem iniciar rodadas.
- Na ficha de autoria, coleções com participação parcial mostram separadamente as obras creditadas. As demais continuam agrupadas. A Estante e a coleção original permanecem intactas.
- Regressão em tools/testar-558-regressao.cjs com dados sintéticos.

## 5.5.7 · 26/12/2026 — Data de Autores

- A consulta de pessoas e estúdios de jogos continua sob demanda. Durante a rodada, o Diagnóstico aguarda a volta ao aplicativo, a conexão e o prazo indicado pelo Wikidata. Retoma somente as pendências e tenta novamente as falhas isoladas.
- Pausar, fechar o aplicativo ou atingir três bloqueios sucessivos sem progresso exige Retomar. A verificação de lançamentos permanece independente.
- Testes em tools/testar-557-regressao.cjs cobrem retomada, prazo da fonte, pausa manual, falhas e preservação dos resultados já verificados.

## 5.5.6 · 26/12/2026 — Consulta de lançamentos

- A consulta continua sob demanda. Enquanto o plugin estiver carregado, a fila aguarda a conexão e o retorno ao aplicativo. Pausar continua exigindo Retomar.
- Falhas isoladas têm uma segunda tentativa. A fila processa outras mídias durante limites temporários de serviço. Se o bloqueio persistir por três respostas consecutivas, a mídia afetada fica disponível para Retomar. A contagem de verificadas exclui falhas.
- Testes em tools/testar-556-regressao.cjs incluem perda de conexão, janela oculta, pausa manual, erro de gravação, bloqueio temporário e retomada seletiva em lote simulado.

## 5.5.5 · 26/12/2026 — Cadastro de cinema

Registro Rápido, cadastro em lote e Completar usam a estreia brasileira para filmes, curtas e documentários. O ano original ainda ajuda a identificar a produção. Sem uma data brasileira segura a busca deixa o lançamento em aberto. Datas preenchidas explicitamente continuam sob controle de quem usa o vault.

Copiar Pedido e Corrigir Fichas incluem a orientação regional em pedidos de cadastro e de correção de lançamento. Consulte [IMPORTAR.md](IMPORTAR.md). O formato dos pacotes permanece compatível. A verificação da fonte é feita na preparação do pacote, pois o validador local não consulta a internet para inferir o país de uma data.

Regressão com `node tools/testar-555-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.5.4 · 26/12/2026 — Estreias brasileiras

Em Diagnóstico → Datas de Lançamento, filmes, curtas e documentários usam a estreia brasileira de cinema. A prévia identifica Brasil. Quando a fonte só traz uma data internacional, a consulta preserva o lançamento cadastrado. Alertas de cinema calculados pelo critério anterior são ignorados. O primeiro uso pode consultar novamente os filmes elegíveis.

A atualização não reverte edições já aplicadas. A consulta continua manual e as alterações continuam sujeitas a confirmação e desfazer. Veja os critérios em [Fontes](FONTES.md).

Regressão com `node tools/testar-554-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.5.3 · 26/12/2026 — Dicas de interface

O Diagnóstico deixa de repetir as ações ao passar o mouse. Consultar, Pausar e Retomar mantêm a identificação da respectiva consulta para leitores de tela. Os atalhos das obras, Ver Mais, Links, seletores de temporada e episódio e controles de avaliação também dispensam dicas redundantes.

Permanecem as informações complementares, como o título da obra no Guia de Estrelinhas, duração de episódios, quantidade de episódios avaliados e o motivo do bloqueio de perfil. A alteração é local aos controles do Phantasmagoria.

Regressão com `node tools/testar-553-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.5.2 · 26/12/2026 — Revisão das fontes de pesquisa

**Diagnóstico → Datas de Lançamento** exclui datas completas passadas, mesmo com marca antiga de anúncio, e datas de hoje com publicação ou consumo confirmado. Temporadas e episódios têm elegibilidade própria. Datas ausentes, parciais e futuras seguem na consulta manual quando há fonte compatível. Uma data passada completa não constitui prova de publicação externa. Se uma estreia venceu sem acontecer, corrija a previsão ou mantenha apenas a precisão conhecida.

As consultas compartilham solicitações idênticas em andamento, têm tempo limite e respeitam pausas por serviço. Buscas por ISBN podem consultar a editora, Google Books, Open Library e BrasilAPI. Áudio sem identificador exige revisão manual. O catálogo sinaliza cobertura parcial.

[Auditoria de fontes e limitações](FONTES.md). Regressão com `node tools/testar-552-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.5.1 · 26/12/2026 — Data de Autores

O Diagnóstico dispensa da consulta e do contador as fichas com duas datas completas que coincidem com a verificação salva do Wikidata. Para pessoas, são nascimento e falecimento. Para estúdios de jogos, fundação e encerramento. Essa confirmação vale mesmo depois de expirar o prazo da consulta comum e ao iniciar outra rodada manual. Quando não restam candidatos, a linha fica oculta.

Datas apenas digitadas, incompletas ou divergentes continuam elegíveis, assim como autores vivos e estúdios em atividade. Sem confirmação local, pode ser necessária uma primeira consulta. Uma correção de datas aceita no Diagnóstico preserva a confirmação mesmo quando a ficha não tem identificador do Wikidata. A consulta de lançamentos segue independente.

Regressão com `node tools/testar-551-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.5.0 · 26/12/2026 — Datas de Lançamento

**Diagnóstico → Datas de Lançamento → Consultar** inicia uma busca independente de Data de Autores. Abrir o Diagnóstico ou usar Reverificar apenas relê os resultados locais dessa consulta. A linha aparece quando há obras com data ausente, parcial, de hoje, futura ou marcada como anunciada. Inclui volumes cadastrados, temporadas e episódios existentes. Uma data passada completa sem anúncio fica fora da busca.

Use Pausar e Retomar para dividir a consulta. Depois de concluída, Consultar inicia uma nova rodada. Os resultados com data identificada ficam atuais por um dia e os inconclusivos por sete dias. A consulta envia às fontes títulos ou identificadores de catálogo e guarda os resultados localmente. Falhas de conexão ficam disponíveis para nova tentativa.

O filtro **Lançamentos** reúne datas encontradas, maior precisão, antecipações e adiamentos. Confira a fonte e a prévia por ficha. Selecione as propostas e confirme. Use Registro Rápido → Desfazer Última Importação para reverter o último lote local. Divergências com perda de precisão ou conflito detectado com consumo exigem revisão manual. O sistema preserva o histórico, as avaliações e a precisão recebida, sem inventar um dia de lançamento.

A cobertura depende da edição. Livros e quadrinhos usam ISBN com Google Books e Open Library. Jogos de PC usam Steam. Cinema usa Cinemeta com identificação do IMDb. Séries e animes usam TVMaze e, para animes, AniList com Jikan para episódios de temporada única com identificador MAL. Os calendários podem variar por região. Sem correspondência segura ou fonte compatível, a obra fica sem proposta. A consulta não cria temporadas ou episódios nem deduz a estreia de uma coleção pela data de um volume.

O Guia de Estrelinhas usa **Cinza Neutro** (#89898C) em Péssima e Detestável, com o mesmo fundo e contorno das outras faixas ajustados à cor.

Regressão com `node tools/testar-550-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0. As fontes externas são simuladas nos testes.

## 5.4.3 · 26/12/2026 — Estúdios de jogos

As fichas marcadas como **Estúdio ou Coletivo** com crédito de autoria em jogo ou coleção de jogos usam a data de **Encerramento** para acinzentar o cartão e o logotipo. Os corações mantêm a cor e a média. Datas futuras ou inválidas não ativam o efeito. O editor mantém os campos Fundação e Encerramento.

**Diagnóstico → Data de Autores → Consultar** inclui esses estúdios. A consulta usa a fundação (P571) e o encerramento (P576) de organizações identificadas no Wikidata. O vínculo exige uma entidade compatível com a indústria de jogos. Na busca pelo nome, exige também evidência de data ou obra. As datas de pessoas e estúdios têm caches separados. Uma aquisição isolada não implica encerramento.

Revise a fonte e as datas propostas no filtro Autores. As correções continuam seletivas e reversíveis. Outras organizações mantêm o comportamento anterior.

Regressão com `node tools/testar-543-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.4.2 · 26/12/2026 — Data de Autores

Em **Sistema → Diagnóstico → Data de Autores**, use **Consultar** para iniciar a busca online. Abrir o Obsidian, recuperar a conexão, abrir o Diagnóstico ou usar Reverificar apenas mantém os resultados locais dessa consulta. O agendamento das versões 5.4.0 e 5.4.1 foi removido.

O botão muda para **Pausar** durante a execução. **Retomar** usa os resultados válidos e consulta as pendências. Uma vez concluída a rodada, **Consultar** inicia uma nova conferência. A consulta iniciada pode continuar com a janela fechada enquanto o Obsidian estiver em primeiro plano. Uma interrupção exige retomada manual.

A barra indica o andamento. Identificações incertas e falhas aparecem em separado. As divergências continuam no filtro Autores com prévia, seleção e desfazer. Se houver seleção ou pesquisa em curso, use Reverificar para recarregar os alertas.

Regressão com `node tools/testar-542-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0.

## 5.4.1 · 26/12/2026 — Retomada da consulta de autores

O Diagnóstico mostra o progresso da consulta em uma linha própria. O contador inclui buscas concluídas sem identificação segura, que aparecem separadamente e não geram sugestões. Falhas ficam pendentes. Um lote incompleto é subdividido para isolar o problema e continuar nas demais fichas. A retomada prioriza as consultas ainda não tentadas e preserva resultados válidos. Em caso de indisponibilidade repetida ou limite de consultas, o painel aguarda e mostra o horário previsto para a próxima tentativa. Mantenha o Obsidian visível e conectado durante a busca. Se houver novas divergências com o Diagnóstico aberto, use Reverificar.

O Guia de Estrelinhas usa fundo quase preto e vermelho dessaturado para Péssima e Detestável no tema escuro.

Regressão com `node tools/testar-541-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0. Os testes incluem respostas incompletas, falha isolada, pausa solicitada pelo servidor e retomada em acervo sintético.

## 5.4.0 · 26/12/2026 — Datas de autores

A conferência começa automaticamente com o Obsidian aberto, visível e online. As fichas de pessoas em Autores são consultadas no Wikidata em pequenos lotes. Cada identificação confirmada é revisitada após 24 horas. Para nomes sem confirmação, uma nova tentativa ocorre após sete dias. O agendamento independe de Atualizar Catálogo. Falhas de conexão preservam os resultados anteriores e acionam nova tentativa.

**Sistema → Diagnóstico → Autores** mostra as divergências encontradas. Confira a data da consulta, a ficha, a sugestão e o link do Wikidata. Se a conferência terminar com a janela aberta, use Reverificar para reler os resultados. A caixa Datas de autores permite pausar e retomar a checagem. O contador indica quantas fichas tiveram identidade confirmada recentemente, inclusive quando a fonte ainda não informa uma data.

A consulta de rotina só atualiza o cache local. Aplique uma sugestão por autor ou selecione várias fichas. Revise a fonte antes de confirmar, especialmente em caso de falecimento. Para reverter o último lote antes de outra operação, use **Registro Rápido → Desfazer Última Importação**. Uma data conflitante com precisão inferior exige revisão manual. A ausência de data na fonte nunca apaga a data local. O sistema respeita Nascimento desconhecido e ignora organizações, exemplos, datas futuras, ambíguas ou aproximadas.

A consulta usa o identificador público da pessoa ou, se ausente, pesquisa o nome público. Sem identificador, exige correspondência única de nome e uma data completa coincidente ou evidência de uma obra em links introdutórios da Wikipédia. A comparação das obras ocorre localmente. A consulta não envia arquivos, histórico, notas ou avaliações. A cobertura depende da identificação e das informações disponíveis no Wikidata.

Regressão com `node tools/testar-540-regressao.cjs CAMINHO_DO_MAIN_JS` e a suíte base de 4.6.0. Os testes usam um vault sintético e respostas HTTP simuladas.

## 5.3.1 · 26/12/2026 — Médias e Guia de Estrelinhas

A série ou anime contribui com uma avaliação por ficha. As afinidades e as estatísticas usam a média completa. Para escolher a faixa do Guia e da distribuição estatística, a média entra na meia estrela mais próxima, com empate para cima. Uma média de 3,75 aparece em 4,0. As regras de coleções, perfis, recência e limite de capas continuam valendo.

As notas aparecem à esquerda das datas de episódio. Péssima e Detestável usam um cinza avermelhado. As estatísticas ignoram o registro implícito de fichas sem data e sem histórico de consumo.

Regressão com `node tools/testar-531-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 5.3.0 · 26/12/2026 — Séries e animes

Use a estrela ao lado de um episódio visto ou **Ações da Obra → Avaliar episódios**. A avaliação em lote da temporada respeita as notas individuais. Cada temporada calcula a média dos episódios vistos e avaliados. Cada temporada avaliada tem o mesmo peso na média da obra. Uma nota ausente fica fora do cálculo. O progresso continua independente da avaliação.

As notas anteriores de temporada servem de base para os episódios já vistos. Onde só havia uma nota geral, ela fornece essa base. Desmarcar retira a nota da média e a conserva para uma remarcação. A exportação completa inclui as notas por episódio.

Marcar registra o número real do episódio sem título automático. Desmarcar remove o registro automático correspondente. Registros com texto pessoal, fixação ou anotações vinculadas ficam protegidos. Em **Diagnóstico**, selecione **Histórico · marcações desfeitas** para revisar pares antigos compatíveis antes de removê-los. A correção pode ser desfeita.

Regressão em ambiente de teste com `node tools/testar-530-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 5.2.1 · 26/12/2026 — Atalhos da obra e seções com conteúdo

A barra da obra traz **Resenha** (pena), **Anotar** (bloco de notas) e **Registrar** (lista com sinal de mais). Os atalhos permitem criar o primeiro item mesmo quando a seção ainda está oculta. Em painéis estreitos, ficam apenas os ícones. O mesmo símbolo de registro aparece no Histórico e nas temporadas.

Resenha e Anotações aparecem quando há conteúdo. Histórico aparece com registros, avaliações ou datas de início e conclusão. Uma temporada provisória vazia fica oculta. Temporadas anunciadas continuam visíveis. Para adicionar ou buscar temporadas, abra **Editar Ficha → Ações da Obra**.

Regressão com dados sintéticos em `node tools/testar-521-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 5.2.0 · 26/12/2026 — Página única da obra

A ficha abre com capa, autoria, temas, indicadores e sinopse. As temporadas continuam disponíveis para séries e animes. Resenha, Histórico e Anotações aparecem em sequência, com os divisores usados no Início. A pena abre a resenha. Use o sinal de mais do Histórico para registrar progresso e o de Anotações para escrever ou guardar uma citação.

O Histórico começa com cinco registros, respeitando os fixados. Anotações começa com três itens. **Ver Mais** acrescenta até dez registros ou seis anotações de cada vez. Textos longos têm **Ler mais**. A Cronologia leva ao evento correspondente mesmo fora da primeira página.

### Revisão visual

| Área | Mudança |
| --- | --- |
| Obra | A página reúne as antigas abas. A capa fica acima dos dados em painéis estreitos. |
| Editar obra ou coleção | Ficha e Ações dividem o mesmo editor. Alternar entre elas mantém o rascunho. Ações que abrem outro editor exigem salvar ou descartar alterações antes. |
| Capa e retrato | Barra compacta de ícones com nomes acessíveis. |
| Avaliação | A metade esquerda da estrela vale meia estrela e a direita vale a inteira. As setas ajustam em passos de 0.5. Use × para limpar. O histórico separa a nota anterior da registrada em duas linhas. |
| Afinidades | O modo Manual mantém a barra e os quatro percentuais. Os botões adicionais de ajuste foram removidos. |
| Registro Rápido | Copiar Pedido e Abrir JSON ficam juntos. Correções e exclusões ocupam outra linha. Recuperação, rascunho e desfazer aparecem quando disponíveis. |

A atualização preserva o protocolo de importação, os pesos salvos e as regras de consumo. O instalador não exige migração de fichas.

### Verificação

Execute `node tools/testar-520-regressao.cjs CAMINHO_DO_MAIN_JS` com a versão 5.2.0. A suíte usa fichas sintéticas e o simulador de Obsidian de 4.6.0. Para conferir a interface em dispositivo, abra uma obra com resenha, mais de cinco eventos e mais de três anotações. Expanda cada seção, abra um evento antigo pela Cronologia e teste a edição de meia estrela. Verifique o editor em painel estreito e a barra de afinidade por toque ou teclado.

## 5.1.0 · 26/12/2026 — Ações nas fichas e contraste

Abra a ficha existente e use o ícone de ajustes ao lado do título. As ações ficam recolhidas no próprio editor. Consultas usam a versão salva. Salve as mudanças antes de abrir outra edição. A instalação não altera fichas.

| O que a revisão da 5.0.4 encontrou | Como acessar na 5.1 |
| --- | --- |
| Opções da Estante herdavam texto claro sem definir o fundo do menu aberto | Seletores do painel e dos editores têm cores próprias para opções, grupos, seleção e itens desabilitados. Respeitam os modos claro, escuro e de cores forçadas |
| Afinidade detalhada dependia da nota em Recomendado | Editar Ficha → Ações da Obra → Detalhes da afinidade |
| Duração audiovisual e publicação exigiam reconhecer valores clicáveis | Ações da Obra → Duração audiovisual em séries e animes. Ações da Coleção → Publicação e consumo, inclusive sem contador |
| Foco e adiamentos eram gerenciados no Início | Na obra é possível fixar o foco, voltar ao automático e reativar os adiamentos daquela obra por fila |
| Correções direcionadas exigiam localizar a ficha no Registro Rápido | Corrigir metadados abre a seleção da ficha atual pelo caminho. Dados pessoais e datas permite revisar só aquela obra. O fluxo em lote continua disponível |
| Título de registro vazio ficava escondido | Registrar Progresso mostra Título Opcional, Revisita e Fixar Registro |
| Meias estrelas e pesos exigiam precisão no toque ou teclado | Seletor de notas e ajuste por toque nos pesos de afinidade, mantendo o total de 100% |
| Links de compra dependiam de Wishlist e vários controles usavam só ícones | Links de Compra disponíveis nas mídias com acervo. Perfis e controles de capa, retrato e logotipo ganham texto |
| Desfazer de lotes antigos dependia da paleta | Registro Rápido distingue o lote antigo da última importação por pacote, priorizando recuperação em caso de interrupção |

Os atalhos existentes permanecem disponíveis. Pressionar o cartão para ver temas continua opcional, pois a ficha já mostra os temas. Os pesos e o algoritmo de afinidade permanecem iguais. Não há novo menu global.

Regressão com dados sintéticos em `node tools/testar-510-regressao.cjs CAMINHO_DO_MAIN_JS`. A suíte usa o simulador de Obsidian da versão 4.6.0 e verifica o contraste declarado em CSS. Para conferir o menu nativo no desktop, abra Estante → Jogos → ordenação e teste os dois temas, foco de teclado e troca de seleção. No iPad, confira os seletores e ações por toque.

## 5.0.4 · 26/12/2026 — Datas automáticas de consumo

- Restaura o preenchimento de datas em cadastros e edições com consumo informado. Aceita mês e ano ou apenas ano. A nota isolada continua sem efeito no consumo.
- O Diagnóstico propõe datas para consumos sem registro pelo filtro Histórico, com prévia, seleção e desfazer. A instalação não reescreve fichas.
- Confira as regras em [IMPORTAR.md](IMPORTAR.md). Teste com `node tools/testar-504-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 5.0.3 · 26/12/2026 — Avaliações e histórico

- Avaliar não conclui obras, não avança o progresso nem distribui notas entre temporadas. O Diagnóstico mantém a conclusão por progresso integral.
- Exportar Acervo consulta o Histórico em lotes, preserva a separação de perfis e recupera datas de início e conclusão quando há registro compatível. Não modifica fichas. Uma data antiga sem indicação de estimativa não pode ser distinguida de uma data informada.
- Importação sem dia de consumo mantém o ano fornecido ou a situação sem inventar um dia. Nenhuma data antiga é reescrita durante a atualização.
- Correções em renomeação de fichas, resumo de afinidade, idioma de coleções, prévia e busca por referência em lote.
- Regressão em ambiente simulado com `node tools/testar-503-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 5.0.2 · 26/12/2026 — Guia de Estrelinhas

Em cada faixa, uma sequência pode contribuir com uma capa. Vale a avaliação pessoal mais recente entre volumes da mesma nota. A mesma sequência pode aparecer em outras notas. Obras avulsas e membros de coleções independentes concorrem separadamente. Permanecem as três vagas por faixa, a ordem de recência e o critério de datas antigas. A mudança só afeta a seleção de exemplos no Início.

Teste com `node tools/testar-502-regressao.cjs caminho/main.js`.

## 5.0.1 · 26/12/2026

- Compartilhado grava os temas da coleção nas fichas dos volumes. Curto e Longo continuam automáticos. Individual mantém classificações independentes.
- Após atualizar, use Diagnóstico → Reverificar e selecione os avisos de temas divergentes. Resolver Seleção mostra os temas e a quantidade de volumes afetados. A confirmação substitui as classificações anteriores. Use Desfazer no Registro Rápido antes de outra operação em lote para restaurar os arquivos.
- A verificação inclui coleções já confirmadas como compartilhadas. Coleções sem temas definidos e vínculos ambíguos exigem revisão.
- Testes com dados fictícios em `node tools/testar-501-regressao.cjs caminho/main.js`.

## 5.0.0 · 26/12/2026

- Registro Rápido recebe tabelas compactas, edita obras existentes, cria coleções em ordem e permite retomar uma prévia interrompida. O formato anterior continua disponível. Veja [IMPORTAR.md](IMPORTAR.md).
- Exportar Acervo abre em Projeto com os dois perfis separados. JSON completo e TXT continuam disponíveis.
- Diagnóstico permite confirmar em lote a herança compartilhada elegível, com prévia e reversão. Divergências ambíguas seguem para revisão.
- Afinidade reutiliza treinamento compatível em memória e oferece cópia resumida ou completa. Os pesos permanecem iguais.
- Para verificar a instalação execute `node tools/testar-500-regressao.cjs caminho/main.js`.

## 4.6.3 · 26/12/2026 — Correção temática direcionada

- Registro Rápido → Corrigir Fichas: obras e fichas de coleções na seleção existente; `themes` e `themeMode` (coleções), com substituição explícita, prévia e reversão.
- Diagnóstico → Exportar → Copiar Pedido permite resolver divergências temáticas por ID; lacunas continuam não substitutivas. Herança compartilhada não regrava tags individuais, nem dados pessoais.
- Pedidos temáticos com regras compactas e amostras agrupadas; resposta mantém o protocolo `phantasmagoria/1` com apenas os campos solicitados.
- Teste: `node tools/testar-463-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.6.2 · 26/12/2026 — Desempate por avaliações e diagnóstico preditivo

- Autores → Melhor Avaliação mantém a média atual (uma contribuição por obra ou sequência); empates são resolvidos pelo número de fichas efetivamente avaliadas em cada nota, da maior nota à menor, e só depois pelo nome. Fichas sem nota, episódios, créditos duplicados e exemplos não contam. Outros modos de ordenação permanecem intactos.
- Diagnóstico Preditivo: retirado o indicador Datas Confirmadas. Amostras sem data e parciais continuam sinalizadas; datas, validação cronológica, afinidade e esquema da exportação são preservados.
- Teste: `node tools/testar-462-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.6.1 · 26/12/2026 — Conclusão automática por episódios

- Séries, minisséries e animes: uma temporada com todos os episódios de seu total conhecido assistidos aparece concluída independentemente de avaliação. Progresso parcial, total desconhecido ou novos episódios ainda não assistidos não concluem uma temporada; marcar ou desmarcar episódios recalcula a apresentação.
- Registrar manualmente o último episódio atualiza a situação da obra e o registro de consumo quando cabível, sem criar avaliações nem completar outras temporadas. A situação geral continua respeitando a disponibilidade dos lançamentos e pausas/abandonos explícitos.
- Fichas antigas com progresso integral têm a situação recalculada na apresentação; o Diagnóstico oferece a gravação retroativa de conclusões comprovadas, em prévia reversível, preservando os registros existentes.
- Teste: `node tools/testar-461-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.6.0 · 26/12/2026 — Diagnóstico unificado e situações de consumo

- Sistema → Diagnóstico: todos os registros ausentes e inconsistências de histórico usam a lista normal de avisos, com prévia inline, filtro Histórico, busca, seleção, adiar e resolução individual/em lote. Removidos os botões e as janelas de correção paralelas. O lote de históricos é transacional e inteiro reversível pelo Desfazer Importação em Lote; a prévia não grava dados.
- A primeira avaliação de obra avulsa pendente ou em andamento pode concluí-la; a mudança de nota, pausa e abandono não alteram o consumo. Em séries e animes, a nota não completa episódios de uma temporada iniciada, parcial, ainda em lançamento ou com total desconhecido. Uma temporada integralmente lançada e sem consumo registrado pode ser concluída ao ser avaliada pela primeira vez.
- A verificação retroativa por nota só corrige obras avulsas pendentes sem evidência de consumo anterior ou parcial. Não infere episódios assistidos de uma nota, nem transforma pausas, abandonos e obras em andamento em conclusões. A falta real de um registro de consumo ou avaliação continua sendo um alerta distinto, sem alterar a situação pessoal.
- Revisões de idioma visíveis na mesma lista, identificadas na contagem e acessíveis pelo filtro Idiomas, sem seleção invisível ou atalho paralelo. Obras ainda anunciadas não geram avisos de ausência de temas e duração/extensão. Verificação de IDs repetidos entre todos os eventos, datas futuras e divergências entre notas atuais e o último evento de avaliação; conflitos exigem revisão em vez de reescrita automática.
- Teste: `node tools/testar-460-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.6 · 26/12/2026 — Correção de conclusões por nota

- Sistema → Diagnóstico → Corrigir Conclusões por Nota mostra fichas avaliadas com consumo ainda não concluído, com seleção individual, nota e data propostas. A gravação depende de confirmação; o último lote pode ser revertido em Desfazer Importação em Lote.
- A correção preserva notas, datas de avaliação e eventos existentes. Adiciona conclusões normais e editáveis, seguindo as regras de datas do histórico e respeitando registros anteriores. Não altera obras já concluídas.
- Em séries e animes, apenas temporadas avaliadas recebem progresso. Episódios lançados após a data de avaliação conhecida não são incluídos; quando essa data é desconhecida, consideram-se os episódios atualmente lançados. Nota geral antiga sem identificação das temporadas, datas incompatíveis e episódios desconhecidos exigem conferência manual.
- Teste: `node tools/testar-456-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.5 · 26/12/2026 — Conclusão ao avaliar

- Registrar ou alterar uma nota de 0,5 a 5 conclui a obra, com um registro normal e editável de consumo além do evento de avaliação. Uma conclusão existente é preservada; retirar a nota não reabre o consumo.
- Em séries e animes, somente as temporadas que recebem novas notas ou alterações são afetadas. Concluem-se apenas episódios lançados, preservando o progresso das demais temporadas. O estado geral segue a regra de episódios disponíveis. Se o total é desconhecido e não há episódios identificados, informe o total antes de avaliar.
- Em jogos, concluir não significa atingir 100% nem platinar. A importação de nota sem situação/progresso/histórico explícito também pode concluir; dados de consumo expressamente informados prevalecem. Não altera avaliações antigas nem modifica registros em massa.
- Teste: `node tools/testar-455-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.4 · 24/12/2026 — Prioridade ao título exato na busca

- Na Estante, a correspondência exata do título tem precedência sobre correspondências parciais ou em outros metadados, independentemente da ordenação escolhida. A ordem selecionada permanece entre resultados de mesma prioridade e quando não há busca.
- A busca continua respeitando filtros e agrupamento de coleções; membros filtrados não promovem seu grupo.
- Teste: `node tools/testar-454-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.3 · 24/12/2026 — Três capas no Guia de Estrelinhas

- Até três avaliações pessoais recentes por nota, mantendo apenas o volume avaliado mais recentemente de uma coleção serializada. Capas salientes à direita com o tamanho e o comportamento habituais.
- Nota, estrelas, separador e rótulo centralizados no mesmo eixo de alinhamento vertical.
- Teste: `node tools/testar-453-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.2 · 24/12/2026 — Alinhamento dos eventos e acesso à Cronologia

- Ícones, textos, estrelas, datas, horários e controles dos cards alinhados pelo centro vertical no Histórico, Cronologia e Atualizações Recentes. Layout compacto e quebra de linha apenas quando necessária.
- Ver Mais em Atualizações Recentes abre diretamente a aba Cronologia; não expande o painel do Início.
- Teste: `node tools/testar-452-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.1 · 24/12/2026 — Histórico e Cronologia compactos

- Registros de avaliação em uma faixa com destaque dourado, estrelas preenchidas no padrão habitual, indicação de temporada e seta quando a nota muda ou é removida.
- Editor de avaliação com data e hora lado a lado, notas em cartões adaptáveis e ação de exclusão separada.
- Na Cronologia, título, situação, progresso e comentários curtos compartilham a linha disponível; o horário permanece à direita. A repetição automática de episódios assistidos é omitida apenas na apresentação, sem esconder desmarcações, ações distintas ou comentários pessoais.
- Teste: `node tools/testar-451-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.5.0 · 24/12/2026 — Histórico editável

- Conclusões, abandonos e progresso já registrados ganham uma entrada datada quando falta o histórico. Prioridade para datas pessoais informadas; na falta delas, lançamento de 2015 em diante, ou uma data entre 2015 e 2025 para lançamentos anteriores. Datas atribuídas são registros comuns e editáveis.
- Avaliações de obras e temporadas, inclusive alterações e remoções, passam a constituir eventos próprios, com edição de data, hora, notas e exclusão no Histórico. Não contam como sessões de consumo.
- Sistema → Diagnóstico → Corrigir Históricos permite conferir e aplicar a correção explícita dos registros existentes. É possível desfazer pelo histórico de importação em lote. Nenhuma correção em massa ocorre ao instalar a atualização.
- Teste: `node tools/testar-450-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.13 · 24/12/2026 — Exemplos de coleções serializadas

- Cada coleção serializada contribui apenas com a obra pessoal avaliada mais recentemente, em todo o Guia de Estrelinhas, mesmo quando os volumes têm notas diferentes.
- A seleção por nota mantém até duas obras distintas elegíveis. Coleções independentes e obras avulsas continuam concorrendo individualmente; datas, avaliações e dados pessoais permanecem intactos.
- Teste: `node tools/testar-4413-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.12 · 24/12/2026 — Alinhamento do Guia de Estrelinhas

- Ponto separador circular de 4 px, espaçamento simétrico de 6 px e alinhamento vertical refinado das estrelas e dos rótulos.
- Teste: `node tools/testar-4412-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.11 · 24/12/2026 — Rótulo do Guia de Estrelinhas

- Ponto discreto separando estrelas e rótulo; nota 4.0 passa a se chamar Ótima.
- Teste: `node tools/testar-4411-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.10 · 24/12/2026 — Hover do Guia de Estrelinhas

- Dica única com o nome da obra, mantendo a acessibilidade e suporte de toque prolongado no iPad.
- Hover do card inteiro com brilho glass, realce da borda e ampliação discreta. O balanço das capas continua independente e as animações respeitam a preferência por movimento reduzido.
- Teste: `node tools/testar-4410-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.9 · 24/12/2026 — Refinamento do Guia de Estrelinhas

- Estrelas usam o preenchimento padrão das avaliações; rótulos coloridos ficam imediatamente depois das estrelas. Cards reutilizam a paleta original das afinidades (verde, verde-claro, amarelo e vermelho) em faixas próprias da escala de notas.
- Capas maiores e cards um pouco mais altos. Capas permanecem à direita, inclusive quando há somente uma obra. Hover com título da obra e balanço padrão das capas.
- Critérios, exemplos, preferências e dados pessoais preservados.
- Teste: `node tools/testar-449-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.8 · 24/12/2026 — Guia de Estrelinhas compacto

- Uma faixa horizontal por nota, de 5.0 a 0.5, com título e descrição à esquerda e capas salientes clicáveis à direita, sem nomes ou tipos repetidos. Paleta semafórica verde–cinza–vermelho também nas estrelas e nas descrições, sem texto introdutório.
- Escala, seleção dinâmica de exemplos, preferências, avaliações e dados pessoais inalterados.
- Teste: `node tools/testar-448-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.7 · 24/12/2026 — Guia de Estrelinhas

- Seção informativa no Início, antes de Atualizações Recentes: dez notas de 0.5 a 5.0 e descrições de satisfação com a experiência. Até duas obras pessoais clicáveis por nota exata; avaliações com data de registro têm prioridade, sem uso de data de edição da ficha. Obras históricas podem usar a data de término conhecida como fallback. Preferência independente dos Ecos em Sistema → Preferências → Início.
- Autores usa Melhor Avaliação por padrão; Favoritos Primeiro e as demais ordenações personalizadas permanecem disponíveis.
- A importação registra o instante de uma nova avaliação separadamente da data de consumo, sem alterar a afinidade prospectiva. Nenhuma avaliação existente é modificada.
- Teste: `node tools/testar-447-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.6 · 24/12/2026 — Restaurar Aba

- Restaurar Tudo passa a se chamar Restaurar Aba. Somente a aba selecionada em Configurar Aba tem suas preferências, mídias, combinações e filtros restaurados. A confirmação identifica a aba.
- As outras abas, temas, afinidades, identidade e registros pessoais ficam intactos. Cancelamento e falha de salvamento preservam as configurações.
- Teste: `node tools/testar-446-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.5 · 24/12/2026 — Ordenação e alinhamento

- Estante e Coleções passam a usar Adicionados Recentemente por padrão. Ordenações personalizadas continuam válidas e Favoritos Primeiro permanece disponível.
- Ícone e texto do botão Restaurar Tudo centralizados.
- Teste: `node tools/testar-445-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.4 · 24/12/2026 — Restaurar Preferências

- Novo botão Restaurar Tudo ao lado de Configurar Aba. Após confirmação, remove as configurações de mídias, filtros e preferências de todas as abas, inclusive combinações, e atualiza as telas abertas.
- Temas favoritos e evitados, afinidades, identidade, acervo e históricos permanecem intactos. Cancelar ou uma falha ao salvar preserva as preferências anteriores.
- Teste: `node tools/testar-444-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.3 · 23/12/2026 — Interface do iPad

- Temas nos cartões: toque prolongado em telas de toque e hover com trackpad no iPad; toque breve, rolagem e ações independentes preservados. O hover nativo do computador permanece.
- iPad: altura dos botões de mídia e seletores alinhada à busca e à navegação, cantos de 5 px e espaçamentos menores entre barras. Painéis estreitos continuam responsivos e o iPhone mantém seu layout.
- Testes: regressão completa com `node tools/testar-443-regressao.cjs CAMINHO_DO_MAIN_JS` e simulação de toque e geometria com Playwright em `node tools/testar-443-ipad.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.2 · 23/12/2026 — Datas de consumo definitivas

- Migração local e idempotente remove a antiga marcação de data estimada de propriedades e registros de consumo. Cada data existente e todo o restante dos dados permanecem intactos; uma cópia local de recuperação é criada antes da alteração.
- A importação não gera datas de consumo: datas completas explicitamente fornecidas entram no histórico. Um ano isolado, situação e progresso sem dia são mantidos sem inventar datas.
- Diagnóstico Preditivo distingue amostras datadas, parciais e sem data, sem categoria de data estimada. A validação cronológica permanece estritamente ordenada; registros prospectivos não são fabricados.
- Estimativas de duração e datas de lançamento continuam disponíveis. Nenhum dado particular integra o pacote de código.
- Testes: `node tools/testar-442.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-442-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.4.1 · 23/12/2026 — Cards compactos

- Retirada da duração dos cards de Continuar no Início. Temporada, progresso e porcentagem permanecem.
- Os cálculos audiovisuais, fichas e estatísticas não mudam.

## 4.4.0 · 23/12/2026 — Duração audiovisual inteligente

- Duração por episódio, temporada e obra, com precedência nessa ordem.
- Total, previsto, disponível, consumido e restante; precisão confirmada, estimada, parcial ou desconhecida.
- Metatemas Curto e Longo preservam os limites originais e usam duração derivada. Obras abertas não recebem Curto definitivo; Longo requer ultrapassar o limite pela extensão conhecida.
- Diagnóstico, importador e esquema phantasmagoria/1 aceitam correções granulares; os antigos totais manuais continuam compatíveis.
- O canal de atualizações distribui exclusivamente código e documentação. Migrações de dados particulares, títulos e metadados corrigidos não são distribuídas pelo GitHub.
- Testes: `node tools/testar-440.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-441-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.3.0 · 23/12/2026 — Mídias

- Séries e Minisséries passam a ter uma aba distinta de Filmes. Filmes, curtas e documentários continuam em Filmes; a classificação anterior de Anime é preservada.
- Ordem: Livros, Quadrinhos, Mangás, Anime, Séries, Filmes, Jogos e Outros. Outros aparece como ícone na barra cumulativa, mantendo seu nome acessível. A barra adapta-se à largura sem rolagem horizontal.
- Estante, Autores, Coleções, Recomendado, Estatísticas e Preferências adotam a nova classificação. As seleções cumulativas antigas de Filmes migram para Séries + Filmes, com migração das preferências por combinação e dos filtros compatíveis. Estatísticas continua com filtro de uma mídia por vez. Oráculo e filas do Início mantêm as seleções existentes, pois já distinguiam Filmes e Séries.
- Nenhuma ficha, avaliação, registro de consumo, coeficiente de afinidade ou histórico prospectivo é reescrito.
- Testes: `node tools/testar-430-regressao.cjs CAMINHO_DO_MAIN_JS`, `node tools/testar-layout-430.cjs CAMINHO_DO_MAIN_JS` (Playwright/Chromium), além dos testes do motor de afinidade 4.0–4.2.

## 4.2.1 · 23/12/2026 — Menu Adicionar Unificado

- O botão + da navegação abre o menu Adicionar do Início em todas as abas, com as mesmas seis opções. Os atalhos locais das fichas e seções permanecem inalterados.
- Regressão: `node tools/testar-421-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.2.0 · 23/12/2026 — Evidência Proporcional

- Comprar e as compras de Recomendado: rótulos isolados como Cotidiano passam a ser Afinidade Temática · Cotidiano. Interações positivas mantêm os dois temas em Sinergia Temática. Temas Favoritos, Autor Bem Avaliado e outros motivos autoexplicativos permanecem curtos.
- Estatísticas: percentuais de avaliações altas (média independente ≥ 4.25) e baixas (menor que 3) ao lado da contagem e média observadas. Cada sequência tem massa total de uma obra; a presença parcial de um tema, autoria ou par nos componentes avaliados recebe sua fração. Obras não avaliadas e Wishlist não entram no denominador. Coleções independentes mantêm uma amostra por título.
- Detalhe de combinação e JSON do Diagnóstico Preditivo exibem a evidência proporcional; o JSON também contém massa efetiva, quantidade de componentes e autoria pseudonimizada. Nenhuma mudança nos coeficientes, pesos, previsões, ordenação ou aprendizado prospectivo da 4.1.
- Testes: `node tools/testar-420.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-420-regressao.cjs CAMINHO_DO_MAIN_JS`; testes de 4.1 e 4.0 continuam válidos.

## 4.1.0 · 23/12/2026 — Aprendizado Contínuo

- Motor Híbrido: regressão regularizada da 4.0 combinada com vizinhança de obras semelhantes por temas, autoria e mídia, ponderada por evidência independente. O ranking considera também a frequência de avaliações altas; a nota prevista e a prioridade de compra permanecem distintas. O mapa de sinergias continua representando os coeficientes estruturais.
- Registro prospectivo local, por perfil, de previsões para obras ainda não avaliadas. As previsões são renovadas após 30 dias, dez novas amostras ou alteração relevante. Só a primeira avaliação manual datada posterior à previsão de uma sequência conta; importações antigas e reavaliações não entram nesse teste. As fichas nunca são reescritas pelo aprendizado.
- Calibração entre três configurações fixas (Estrutural, Híbrido e Similaridade), inicialmente Híbrido, com influência de vizinhança de 0%, 35% e 70%, reduzida quando a evidência é escassa. Requer 36 resultados independentes e pelo menos 12 novos por decisão, seleção e validação temporal separadas, representação de notas altas/baixas e ganho mínimo de precisão/ranking nos dois blocos. Sem evidência suficiente, mantém o motor atual. Manual mantém a fórmula e pesos anteriores.
- Diagnóstico Preditivo: motor ativo, resultados validados, erro prospectivo, comparação retrospectiva 4.1/4.0/3.7.4/média, AUC e acerto no Top 20%. Os testes retrospectivos usam sempre a configuração inicial da 4.1, sem aproveitar a calibração futura. Exportar e Copiar JSON incluem previsões prospectivas e histórico de calibração pseudonimizados, sem títulos, caminhos, nomes, hashes de fichas ou imagens.
- O histórico de previsões é armazenado nas preferências locais do plugin; para conservar o aprendizado em vários dispositivos, mantenha o backup e a sincronização das preferências/plugins configurados. A promoção não é garantia de precisão futura. Nenhum registro pessoal é submetido ao GitHub.
- Testes: `node tools/testar-410.cjs CAMINHO_DO_MAIN_JS`, `node tools/testar-410-regressao.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-400.cjs CAMINHO_DO_MAIN_JS`.

## 4.0.3 · 23/12/2026

- Mapa temático: nomes das linhas alinhados à esquerda e margem reduzida, preservando a matriz completa de quadrados responsivos sem rolagem lateral.
- Diagnóstico Preditivo: Copiar JSON executa as validações restantes do perfil selecionado, copia o pacote completo em formato compacto e oferece seleção manual quando o acesso ao clipboard está bloqueado. Exportar JSON permanece disponível; a cópia não cria arquivo.
- Motor e dados preservados. Regressão: `node tools/testar-403-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 4.0.2 · 23/12/2026 — Afinidades Compactas

- Sistema e detalhes de afinidade: indicadores coloridos, ações compactas e centralizadas, Title Case e remoção de explicações na interface. As informações metodológicas permanecem no guia e no diagnóstico exportável.
- Estatísticas: mapa de calor dos 19 temas manuais, sempre completo, com quadrados coloridos adaptados à largura do painel, sem números ou rolagem lateral. Curto e Longo são classificadores de duração. Em Ambos, o triângulo superior indica Meu Perfil e o inferior Perfil Dela. Selecionar uma célula abre os coeficientes e a evidência. A expansão autoral não oferece recolhimento redundante.
- Diagnóstico Preditivo: Exportar JSON salva em `Sistema/Exportações`, executando os métodos restantes do perfil selecionado. O pacote `phantasmagoria/affinity-diagnostic/1` contém amostras pseudonimizadas, pesos, coeficientes, notas previstas/reais, erros, folds, métricas e recortes por mídia/tema; exclui títulos, caminhos, nomes de autores, resenhas e imagens. Notas, datas e preferências continuam pessoais; nada é enviado ao GitHub.
- A exportação permite revisar e testar o algoritmo, mas não altera automaticamente a fórmula. A lógica preditiva e os registros permanecem inalterados.
- Regressão: `node tools/testar-402-regressao.cjs CAMINHO_DO_MAIN_JS`; motor: `node tools/testar-400.cjs CAMINHO_DO_MAIN_JS`.

## 4.0.1 · 23/12/2026 — Apresentação das Afinidades

- Sistema: modos Automático e Manual integrados a um único painel, diagnóstico em ação separada, indicadores de amostras e configurações mais legíveis. Diagnóstico Preditivo com qualidade do histórico, comparação gráfica dos erros, progresso e resultados mantidos por perfil e método durante a sessão.
- Estatísticas: o seletor principal controla também os temas favoritos/evitados. Em Ambos, os dois conjuntos são identificados sem seletor adicional. Afinidade Autoral tem busca sem acentos e expansão em blocos de oito.
- Combinações Temáticas: matriz simétrica de coeficientes, verde para sinergia, rosa para antagonismo e traço para ausência de evidência. Até oito temas relevantes inicialmente; seleção personalizada ou todos os temas presentes nas interações. Em Ambos, cada célula compara os dois perfis na mesma escala. Toque para examinar o par e acessar obras relacionadas.
- Fórmula preditiva, avaliações, registros pessoais, pesos manuais, preferências e protocolo de importação preservados.
- Regressão: `node tools/testar-401-regressao.cjs CAMINHO_DO_MAIN_JS`; motor: `node tools/testar-400.cjs CAMINHO_DO_MAIN_JS`.

## 4.0.0 · 23/12/2026 — Afinidades Preditivas

- Novo motor local de regressão regularizada, com efeitos aprendidos separadamente por perfil e uma amostra independente por sequência. Obras editoriais independentes continuam contando separadamente.
- Temas, autoria e mídia aprendem efeitos positivos e negativos; pares temáticos exigem evidência conjunta e de contraste. Interações raras sofrem regularização reforçada. Favoritos e temas evitados são sinais declarados, não avaliações fictícias.
- A afinidade estima nota de 0 a 5, enquanto a penalidade de acervo só afeta a prioridade das sugestões de compra. O lacre mantém o desenho, as cores, a tipografia e a animação; toque ou teclado abre a explicação, a confiança e as contribuições.
- Sistema → Afinidades: Automático por padrão. Manual mantém pesos existentes e permite ajustar a influência relativa aos valores de referência 15/25/50/10, sem alterar a média aprendida ou o efeito da mídia. As preferências e avaliações pessoais não são alteradas.
- Diagnóstico Preditivo: validação por cinco grupos independentes (datas omitidas), ou cronológica (somente amostras com datas confiáveis). Comparação com o modelo 3.7.4 e a média de treinamento, erro absoluto médio, erro até 0.5, viés e acerto das previsões altas. Preferências atuais são excluídas dos testes por não terem histórico temporal. Os resultados não são garantia de precisão futura.
- Avaliações sem data confiável conservam peso histórico moderado, sem sinal recente. O diagnóstico identifica lacunas em temas, autoria e datas. A confiança é medida de cobertura de evidência, não probabilidade calibrada.
- Cálculo e validação permanecem locais; não há dependências novas, envio de histórico, alteração de fichas ou mudança no protocolo de importação.
- Testes: `node tools/testar-400.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-400-regressao.cjs CAMINHO_DO_MAIN_JS`.

## 3.7.4 · 23/12/2026

- Recomendado: lacres de afinidade com números em peso regular (400), preservando o restante do estilo.

## 3.7.3 · 23/12/2026

- Recomendado: peso tipográfico dos números nos lacres reduzido de 700 para 500, sem alterar tamanho, cores, contorno ou funcionamento.

## 3.7.2 · 23/12/2026

- Recomendado: selos Lacre Orgânico em sobreposição ao card, notas com ponto decimal e quatro faixas de afinidade coloridas, filtro por faixa, animação breve respeitando redução de movimento. Removidos a barra sob a nota e o cabeçalho de contagem. Algoritmo, prioridades e filtros anteriores preservados.

## Selos de Afinidade · 5.8.9

Em Recomendado, os selos utilizam as notas exibidas com uma casa decimal: Muito Alta 4.3–5.0 (verde), Alta 4.0–4.2 (verde-lima), Moderada 3.5–3.9 (âmbar), Baixa 0.0–3.4 (vermelho). O filtro Afinidades combina com busca, mídia, temas e finalidade; Todas restaura a faixa neutra nas Preferências. A classificação representa a pontuação, não a confiança estatística das amostras. O algoritmo de afinidade e a ordem das sugestões permanecem inalterados.
- Regressão: `node tools/testar-372.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-372.cjs CAMINHO_DO_MAIN_JS`.

## 3.7.1 · 23/12/2026

- Cronologia: corrige o início do ano no filtro Este Ano e valida os intervalos e meses. Botão Período à direita da busca; demais filtros e dados preservados.

- Regressão: `node tools/testar-371.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-371.cjs CAMINHO_DO_MAIN_JS`.

## Recomendado · 3.7.0

- Recomendado: lista completa de obras elegíveis para consumo ou compra, ordenada pela afinidade, sem rodízio, limite de quantidade ou exclusão por paridade. Busca, filtros de mídia, finalidade e temas; cartões compactos com pontuação e ação contextual. Cronologia acessível pelo relógio; Comprar e Continuar inalterados.
- A aba Recomendado combina obras disponíveis para consumir e compras possíveis em uma lista completa, da maior para a menor afinidade (0 a 5, não uma avaliação pessoal). Os cartões mostram a principal razão ou a ausência de evidência forte. Prioridades existentes desempatam; não há ordem alfabética nem rodízio. Filmes e séries disponíveis, obras do acervo e próximos itens de sequências podem ser registrados; Wishlist recebe a ação de Comprar. Obras concluídas, pausadas, abandonadas ou indisponíveis não são sugeridas. Sequências respeitam a continuidade e as oportunidades de completar a coleção; agrupamentos independentes não exigem ordem; o botão Ver Mais carrega todos os restantes em lotes, sem excluir o último cartão. Os filtros de Comprar, Continuar e seus adiamentos são específicos do Início e não alteram esta consulta completa. Os filtros da nova aba podem ser definidos em Preferências. Cronologia permanece no relógio da navegação.
- Regressão: `node tools/testar-370.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-370.cjs CAMINHO_DO_MAIN_JS`.

## Cronologia · 3.6.1

- Botão Período à esquerda da busca, com altura uniforme, seleção ativa identificada e filtros na linha seguinte. Em telas estreitas, intervalos usam o rótulo compacto Período; datas completas permanecem no seletor.
- Regressão: `node tools/testar-361.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-361.cjs CAMINHO_DO_MAIN_JS`.

## Ordenações Cronológicas · 3.6.0

- Em Estante e Coleções, Ordem distingue Adicionados Recentemente / Adicionados Há Mais Tempo (cadastro da ficha), Lançamentos Recentes / Lançamentos Antigos (publicação/estreia) e Última Atividade / Atividade Mais Antiga (último registro real de consumo). Fichas novas registram a data de cadastro separadamente; para fichas anteriores, usa-se a criação do arquivo, quando conhecida, que pode refletir uma cópia ou sincronização. Datas ausentes ficam no fim em ambas as direções. Coleções usam a data de sua ficha, sua estreia (ou o lançamento mais antigo de seus componentes) e a última atividade de seus componentes, independentemente do filtro de mídia. As preferências antigas Recentes e Antigos passam a Última Atividade e Atividade Mais Antiga. As demais ordenações e recomendações não mudam.
- Regressão: `node tools/testar-356.cjs CAMINHO_DO_MAIN_JS`, `node tools/testar-sort-356.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-356.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Acabamento de Afinidades · 3.5.3

- Rótulos e porcentagens alinhados no mesmo eixo central, com número e símbolo de mesmo tamanho e cor. Rodapé compacto, sem total redundante; restauração por ícone de atualização com nome acessível.
- Barra, pesos, arraste contínuo, salvamento, toque e teclado permanecem inalterados.
- Regressão: `node tools/testar-355.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-355.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Barra Única de Afinidades · 3.5.2

- Três divisores brancos com sombra discreta em uma única barra colorida. Movimento contínuo ao arrastar; pesos inteiros de 1% e total invariável de 100%. Ao encontrar um divisor vizinho, o divisor o empurra sem cruzar a ordem.
- Valores e percentuais centralizados, com as cores dos respectivos títulos. Nenhuma barra individual. Mouse, toque e teclado, inclusive pesos de 0%, sem arredondar configurações existentes.
- Restaurar Padrão e Salvar permanecem; não há alterações no cálculo, prioridades ou rodízio.
- Regressão: `node tools/testar-354.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-354.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Controles de Afinidades · 3.5.1

- Quatro controles deslizantes com bolinhas coloridas, porcentagens visíveis e passos de 5% entre 0 e 100. Compatíveis com toque, mouse e teclado; a barra, a soma obrigatória de 100%, a restauração e o salvamento permanecem.
- Pesos salvos em múltiplos de cinco são preservados. Para pesos anteriores com precisão de 1%, a interface sugere o arredondamento preservando 100% e só aplica a mudança ao salvar.
- Rótulos e ações em Title Case. Removido o texto explicativo redundante no rodapé de Afinidade; a fórmula, prioridades e rodízio não mudam.
- Regressão: `node tools/testar-353.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-353.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Composição das coleções e pesos de afinidade · 3.5.0

- **Composição** na edição da coleção: Automática, Sequência ou Obras independentes. A classificação é separada de Temas compartilhados/individuais; o automático considera o título, descrição, mídia, padrão dos componentes e classificação temática. Uma escolha explícita prevalece.
- Coleções editoriais, bibliotecas, antologias e agrupamentos de títulos independentes continuam agrupados visualmente, mas cada obra contribui separadamente para a afinidade temática, média de autoria e interesses recentes. A duração efetiva é individual. Sequências narrativas continuam agrupadas como uma amostra para evitar inflar a evidência.
- Comprar, Continuar e Oráculo não tratam livros independentes de uma mesma coleção como volumes que precisam ser consumidos ou adquiridos em sequência. As prioridades de sequências reais e o rodízio sem ordem alfabética permanecem.
- Sistema → Afinidades: quatro pesos editáveis em percentuais inteiros (0–100), com soma obrigatória de 100%, indicador colorido, restauração e salvamento. Padrão: 40% autores favoritos, 30% avaliações autorais, 20% temas, 10% interesses recentes. Pesos globais; histórico, favoritos e preferências temáticas continuam separados por perfil. Não alteram as prioridades fixas de continuação nem o rodízio.
- Sistema → Exportar Acervo salva localmente um JSON estruturado ou TXT datado em Sistema/Exportações ou copia seu conteúdo. O JSON inclui também fichas de autoria, sinopses, identificadores, vínculos e episódios com suas datas, sem caminhos locais. É um retrato para consulta, não um pacote de importação. Organiza todas as obras por perfil e mídia, incluindo wishlist, coleções, metadados, temas efetivos, situação, progresso, avaliação e lançamentos cadastrados, sem incluir resenhas, diário ou histórico detalhado.
- Importação: campo opcional `collectionMode` (`serial` / `independent`), sem substituir escolhas existentes em reimportações normais. Consulte IMPORTAR.md. Não há migração destrutiva ou alteração do histórico.
- Regressão: `node tools/testar-affinity-352.cjs CAMINHO_DO_MAIN_JS` (substitui testes de afinidade da 3.4.9), `node tools/testar-352.cjs CAMINHO_DO_MAIN_JS`, `node tools/testar-import-352.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-352.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Acinzentamento seletivo · 3.4.11

- Capas, detalhes e fundo continuam acompanhando os níveis de acinzentamento. Estrelas, corações, progresso, marcadores de perfil e ações permanecem coloridos, inclusive em cards de coleção e listas compactas. A lua e o calendário da obra em foco também mantêm suas cores.
- Testes: `node tools/testar-351.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-351.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Corações de autoria · 3.4.10

- Os corações da avaliação média mantêm a cor original em autores falecidos. O acinzentamento dos demais detalhes e o comportamento ao interagir permanecem.
- Testes: `node tools/testar-350.cjs CAMINHO_DO_MAIN_JS` e `node tools/testar-layout-350.cjs CAMINHO_DO_MAIN_JS` (Chromium/Playwright).

## Filtros de temas no Início · 3.4.9

- Comprar, Continuar e Lançamentos filtram pelas etiquetas efetivas da obra, sem substituir Curto/Longo pela extensão da coleção.
- A classificação da coleção e a duração usada pela afinidade permanecem independentes da seleção explícita. Prioridades, pesos e rodízio são preservados.
- Regressão: `node tools/testar-349.cjs CAMINHO_DO_MAIN_JS` (substitui a expectativa antiga de duração agregada nos filtros de Comprar).

## Continuidade de filtros · 3.4.8

- Estante, Autores e Coleções mantêm a ordenação, acervo, situação, favoritos, formato, plataforma, autoria, pesquisa, temas e demais filtros compatíveis ao adicionar ou retirar mídias.
- Opções incompatíveis retornam ao estado neutro e não reaparecem ao voltar à mídia anterior. Combinações não injetam filtros de outros perfis durante a visita. Preferências iniciais e Restaurar Filtros continuam funcionando como antes.
- Os formatos de filmes de anime conservam seu significado mesmo quando a seleção alterna entre Anime e combinações.
- Regressão: `node tools/testar-348.cjs CAMINHO_DO_MAIN_JS`.

## Acabamento dos seletores de mídia · 3.4.7

- Mesma geometria das barras de mídia em Estante, Autores, Coleções e Preferências. Todas usa o botão de grade; os rótulos permanecem em uma única linha e os botões têm altura uniforme. Em painéis estreitos, a grade reorganiza a linha completa em quatro ou duas colunas, com alvos maiores ao toque.
- Os filtros e seleções existentes permanecem intactos. A tipografia e os espaçamentos foram ajustados sem novos textos auxiliares.
- Regressão: `node tools/testar-347.cjs CAMINHO_DO_MAIN_JS` e teste de geometria com Chromium (`node tools/testar-layout-347.cjs CAMINHO_DO_MAIN_JS`, requer Playwright).

## Seleção cumulativa de mídias · 3.4.6

- Estante, Autores e Coleções permitem selecionar várias mídias na mesma linha, com as cores de cada mídia. Clique em uma mídia já selecionada para retirá-la; a grade ou a retirada da última seleção retorna a Todas.
- As Preferências permitem selecionar a combinação inicial de cada aba e configurar filtros independentes por combinação. Perfis individuais antigos permanecem compatíveis. Combinações sem perfil próprio mantêm filtros gerais e não herdam formatos ou plataformas incompatíveis.
- Busca e temas persistem ao alternar mídias durante a visita; entrar em outra aba principal restaura suas preferências iniciais. Links de temas continuam abrindo a mídia da ficha, no acervo quando aplicável.
- Regressão: `node tools/testar-346.cjs CAMINHO_DO_MAIN_JS` (DOM e fichas sintéticas).

## Episódios e títulos · 3.4.5

- Lixeira compacta em cada episódio e no rodapé da temporada, com o padrão visual dos editores. Exclusão individual confirmada em rascunho e aplicada ao salvar; cancelar não modifica a ficha.
- O total e os metadados acompanham a exclusão. A numeração e o histórico de episódios consumidos são protegidos; apenas episódios posteriores sem registro podem ser renumerados. Buscas online não recompõem o trecho reorganizado.
- Os cards das coleções não acrescentam Vol. ao título cadastrado. A posição continua controlando a ordenação e os títulos já numerados são preservados.
- Regressão: `node tools/testar-345.cjs CAMINHO_DO_MAIN_JS` (DOM e fichas sintéticas).

## Exclusão de temporadas · 3.4.4

- A engrenagem de cada temporada abre seu editor, agora com Excluir Temporada no rodapé. Confirmação obrigatória; a ação não renumera outras temporadas, não modifica a obra ou seu histórico e não é permitida se houver avaliação, progresso ou registro associado. A última temporada permanece editável.
- A busca online de temporadas e episódios respeita exclusões manuais. Adicionar novamente a temporada ou importar explicitamente sua estrutura por JSON restaura a possibilidade de atualizar seus dados.
- O botão de setas circulares é uma busca online de metadados, não uma atualização visual. Seu nome acessível foi esclarecido.
- Testes de confirmação, cancelamento, exclusão de metadados, proteção de histórico, concorrência, busca online e reimportação com dados sintéticos: `node tools/testar-344.cjs CAMINHO_DO_MAIN_JS`.

## Caixas de seleção · 3.4.3

- Componente nativo compartilhado pelas 25 ocorrências de checkbox, com largura, altura, flex e dimensões lógicas fixas, independentes das regras dos campos de texto e do tema do Obsidian. Caixas quadradas de 16 px (18 px para ponteiro tátil), canto discretamente arredondado, cor verde-água e marca contrastante.
- Rótulos de Sem ISBN, data desconhecida, estúdio, retrato e duração aproximada alinhados e sem compressão. Seleções em lote, Diagnóstico, confirmação, importação e preenchimento inteligente usam o mesmo padrão.
- Suporte aos estados desmarcado, marcado, parcial, desabilitado e foco; eventos e valores nativos mantidos. Sem alterações no protocolo ou no acervo.
- Regressão: `node tools/testar-343.cjs CAMINHO_DO_MAIN_JS`; complementa os testes de edição com verificação da fábrica, dimensões, eventos, campos de ausência e presença das regras de estilo. Usa DOM simulado e não substitui a inspeção visual no Obsidian instalado.

## Correção crítica dos editores · 3.4.2

- Corrigida a exceção `format.addEventListener is not a function`, que impedia a abertura dos formulários de obras e do Registro Rápido desde a integração dos identificadores editoriais.
- Formato, plataforma, ISSN, Sem ISBN e campos dependentes são atualizados pelo mesmo fluxo, inclusive no preenchimento programático. O total digitado permanece nas mudanças de mesma unidade, e a plataforma preserva o objetivo do jogo.
- O rascunho deixa de gravar após o fechamento do editor. A busca de metadados pela capa usa os mesmos campos de identificadores do formulário.
- Regressão: `node tools/testar-342.cjs CAMINHO_DO_MAIN_JS`. O teste usa DOM e API do Obsidian simulados, com fichas sintéticas; abre, altera e salva os formulários reais. Não contém arquivos pessoais, não exige acesso à rede e não substitui os testes no Obsidian instalado.

## Navegação · 3.4.1

- Temas das fichas abrem a Estante na mídia correspondente, com o tema na pesquisa e o filtro Tenho quando aplicável. A navegação mantém seu destino se o painel do Obsidian for recriado.
- As abas principais iniciam com a mídia e os filtros configurados em Preferências, sem recuperar as alterações temporárias da visita anterior. Dentro de uma mesma aba, mudar de mídia mantém a busca e as preferências temporárias por mídia.
- Testes de destinos, carregamento de painéis recriados, pesquisas, preferências, cliques concorrentes e regressões; sem alterações nas fichas ou nos dados de consumo.

## Autores e Afinidade · 3.4.0

- Os corações dos autores são automáticos: média das notas das obras, com cada coleção avaliada como uma amostra independente. Obras sem nota não entram na média; a estrela de favorito é independente. Notas manuais antigas de autoria são preservadas, mas não usadas no cálculo nem convertidas em favoritos.
- Comprar: quatro componentes absolutos — 40% autor explicitamente favoritado, 30% avaliações das obras do autor, 20% afinidade temática, 10% interesses recentes. Evidência ausente é neutra (3,5/5); ausência de qualquer evidência positiva não gera recomendação. O favorito tem o maior peso individual. Obras mal avaliadas puxam a afinidade autoral para baixo.
- As avaliações mais antigas têm peso gradualmente reduzido (meia-vida de um ano, piso de 25%). A média de corações é a média real, não o escore preditivo. O componente recente é calculado separadamente, sem duplicar sua influência no histórico. Temas favoritos/evitados continuam atuando no componente temático.
- Prioridades de compra, identidade independente do título, filtros, limites por autor/coleção e até 18 sugestões por afinidade continuam preservados. O rodízio diário só pode inverter candidatos comparáveis (diferença de até 0,12 na escala de 0–5), respeitada a diversidade. Nenhum desempate usa ordem alfabética.
- Afinidade dos dois perfis continua separada. A estrela de autoria existente pertence ao Meu Perfil e não é propagada para o Perfil Dela.
- Protocolo de importação inalterado; não são necessárias novas notas de autoria. O histórico de consumo e os metadados pessoais permanecem intactos.

## Identificadores editoriais e temas compartilhados · 3.3.0

- ISBN e ISSN validados no cadastro, edição, importação, correções e Diagnóstico. Sem ISBN diferencia ausência confirmada de um identificador ainda por pesquisar. ISSN de periódicos pode ser compartilhado por diferentes volumes.
- Coleções têm classificação automática, compartilhada ou individual. As fichas de narrativas serializadas podem herdar temas sem destruir a classificação original. Curto/Longo e tags não temáticas continuam independentes; a desvinculação preserva o tema efetivo.
- Autores: busca, ordenação e filtros na mesma linha, com quebra responsiva. Identificadores e seletor temático usam os controles compactos do vault.
- Testes de regressão e cenário sintético com 18 volumes e ISSN comum, reimportação e integridade de histórico. Sem fichas privadas no repositório.

## Comprar Dinâmico · 3.2.5

- Compras prioritárias continuam fixas; até 18 sugestões por afinidade alternam diariamente sem qualquer ordenação alfabética. A seleção é estável dentro do dia, com exposição recente de até sete dias e variação limitada para que a afinidade continue predominante.
- Mantém os limites por autor, motivo temático e coleção; nenhuma sugestão desqualificada entra para completar a grade. A paridade jamais remove uma compra prioritária.
- Curto/Longo usa a extensão da coleção no Comprar. Obras futuras do acervo não penalizam a afinidade como pendências disponíveis. Pesos aprovados mantidos.

## Comprar · 3.2.4

- A fila apresenta uma quantidade par de recomendações, antes e depois de expandir, respeitando filtros e adiamentos. Quando o total é ímpar, a última sugestão da ordem existente não é exibida; nenhuma obra ou pontuação é alterada. A grade tem até duas colunas conforme a largura disponível.

## Lançamentos e Editor de Temporadas · 3.2.3

- Lançamentos volta aos cartões compactos, mostrando apenas a próxima estreia ou episódio datado de cada temporada. Episódios antigos não ocupam a fila; a estreia de uma nova temporada prevalece sobre o último episódio cadastrado da temporada imediatamente anterior quando a data coincide.
- Editor com maior espaço para títulos, datas alinhadas, indicação de disponibilidade pelas cores e seleção explícita do intervalo somente acima de 25 episódios. O histórico e os metadados são preservados.
- Testes: `node tools/testar-323.cjs /caminho/para/main.js`.

## Apresentação de Lançamentos e Temporadas · 3.2.2

- Uma única capa por obra com lançamentos internos; datas alinhadas e eventos que compartilham a data agrupados visualmente. Adiamento, filtros e consumo permanecem independentes.
- Temporadas e episódios com cor da mídia, títulos legíveis, datas alinhadas em coluna própria, layout responsivo e distinção de conteúdo futuro sem acinzentar todo o cartão.
- Testes: `node tools/testar-322.cjs /caminho/para/main.js`.

## Navegação por Temas · 3.2.1

- Os temas das fichas abrem a Estante na aba da mídia correspondente, buscando a tag e selecionando Tenho quando o formato possui acervo. Mídias sem filtro de acervo mostram as obras cadastradas. O cartão de coleção também pode corresponder a seus próprios temas quando o agrupamento está ativo.
- Testes: `node tools/testar-321.cjs /caminho/para/main.js`.

## Lançamentos Internos · 3.2.0

- Temporadas e episódios de anime, série ou minissérie têm estreia opcional e editável, com ano, mês ou dia. A ausência não gera pendências.
- Lançamentos reúne estreias de obras, novas temporadas e episódios individuais, sem duplicar a temporada e seu primeiro episódio quando coincidem, usando a capa da obra.
- Progresso considera conteúdo disponível; episódios anunciados não podem ser registrados antes do lançamento. Obras concluídas podem voltar ao Continuar quando houver novos episódios disponíveis. Histórico e avaliações anteriores permanecem.
- Importação compatível com `phantasmagoria/1`: temporadas e episódios parciais, datas por número, correções e remoções explícitas. Veja [Lançamentos internos](IMPORTAR.md#lançamentos-internos-320).
- Testes: `node tools/testar-320.cjs /caminho/para/main.js`. O cenário Rayearth usa a estreia fornecida de 06/01/2027; o restante dos dados de teste é fictício.

## Taxonomia de temas

A classificação editorial usa os 19 temas manuais e as regras definitivas de inclusão, exclusão e aplicação individual descritas no [protocolo de importação](IMPORTAR.md#taxonomia-definitiva-de-temas-obrigatória-na-classificação). Leia essa seção antes de gerar qualquer novo JSON, completar ou corrigir fichas. Ciência abrange obras de estudo; Histórico abrange narrativas historicamente situadas; Mitologia exige inspiração substancial em mitos ou folclores reais. Curto e Longo são metatemas automáticos. Não propague temas da coleção automaticamente para suas obras.

## Coleções, Pesquisa e Temas · 3.1.9

- A pesquisa é compartilhada entre as abas de mídia da mesma tela; os filtros e ordenações continuam independentes por mídia. Restaurar filtros limpa a busca.
- Curto e Longo em coleções têm limites próprios: mangás até 4.000 páginas; livros e quadrinhos até 2.000 páginas; filmes 10h; anime 20h; séries 36h; jogos 90h. Os limites são inclusivos. Em Afinidade e Comprar, a duração de componentes vinculados considera sua coleção; os gráficos de consumo por obra e a classificação individual são preservados. A extensão só é estimada com ao menos dois valores e metade dos integrantes previstos, salvo quando a soma conhecida já excede o limite.
- Sistema: seção Temas com cartões de favoritos e evitados, iguais aos de Afinidade, e seleção de perfil.
- Calendário de Consumo: 78% de intensidade com uma atividade, 92% com duas, 100% com três ou mais; cadastros isolados continuam neutros.
- Testes: `node tools/testar-319.cjs /caminho/para/main.js`.

## Ícones e Alinhamento · 3.1.8

- Temas Evitados com polegar para baixo: contorno no cabeçalho, preenchido na cor individual do tema no cartão, sem espelhamento.
- Ícones e rótulos dos temas centralizados no mesmo eixo vertical.
- Comparação de afinidade: colunas e barras de largura uniforme, independentes do tamanho dos metadados e da presença de resultados no outro perfil.

## Contraste das Preferências · 3.1.7

- Temas Evitados em azul acinzentado, com ícone de coração partido. Favoritos permanecem rosa. Os nomes e ícones dos temas continuam usando a cor do respectivo tema.

## Cores e Preferências de Duração · 3.1.6

- Painéis de Favoritos em rosa e Evitados em vermelho-terra, com contraste de títulos, contornos e fundos. Os ícones e nomes dos temas usam as respectivas cores em ambos.
- Curto e Longo também podem ser favoritos ou evitados. A classificação continua automática conforme a duração da obra; só afeta a afinidade quando marcada explicitamente como preferência. Não altera o cadastro manual nem os pesos gerais.

## Preferências Temáticas · 3.1.5

- Painéis minimalistas de Temas Favoritos e Temas Evitados, com cartões coloridos somente para as escolhas existentes e largura adaptável ao número de itens. O seletor completo abre apenas ao editar.
- Preferências independentes por perfil, compartilhadas entre Afinidade e Visão Geral. Um tema só pode ser favorito, evitado ou neutro.
- Favoritos e evitados aplicam a mesma intensidade de declaração (65% do componente temático individual, em direção a 5 ou a 0; 35% do histórico quando existente). Temas evitados diminuem a afinidade e não geram bônus de combinação ou justificativas positivas de compra. A preferência negativa não é um bloqueio absoluto e não altera as notas reais, as prioridades de continuidade ou os pesos gerais de afinidade.

## Favoritos, Estatísticas e Navegação · 3.1.4

- Temas Favoritos em painel de cartões coloridos: no topo de Afinidade e no final de Visão Geral. As escolhas são compartilhadas entre as duas telas, separadas por perfil, persistentes e independentes dos filtros. A afinidade é recalculada imediatamente.
- Períodos e filtros de Estatísticas em linhas próprias, compactas e com largura total.
- Retirada a seção Últimas Fichas Abertas e a coleta de navegação do plugin principal e do auxiliar de navegação padrão, com backup do código auxiliar. As Atualizações Recentes, os registros de consumo e os dados existentes são preservados.

## Estatísticas, Interface e Afinidade · 3.1.3

- Estatísticas: seletor compacto de Ambos, Meu Perfil e Perfil Dela, com indicadores combinados e afinidades individuais lado a lado; a seleção da outra pessoa não altera o cálculo do perfil pessoal.
- Temas preferidos por perfil na barra de filtros; restauração de filtros persistente nas seis abas que possuem esse controle. Filtros, ordenações e perfis usam a largura disponível, com linhas agrupadas e espaçamento de 5 px.
- Detalhes dos gráficos: cartões com ícone e cor da mídia, em duas colunas no desktop e uma em telas estreitas. Valores numéricos neutros em branco e ano integrado ao cabeçalho do calendário. Comentários na Cronologia ocupam sua própria linha e não são truncados; alterações de filtros preservam a posição de rolagem.
- Afinidade: 45% temática, 40% autoral e até 15% de interesses recentes (meia-vida de 45 dias, janela de 120 dias). O peso histórico das avaliações decai progressivamente: 25% + 75% × 2^(-idade em dias/365); datas estimadas reduzem a confiança temporal e datas desconhecidas recebem o piso. Corações explícitos respondem por 60% do componente autoral quando há evidência inferida. Quando falta evidência, os pesos disponíveis são redistribuídos.
- Comprar mantém as prioridades naturais de coleção, evidencia autorias favoritas, e usa “Em Alta” em lugar de “Fase”. Oráculo com espaçamento igual aos controles originais de registro.
- Validação local: 194 testes internos e regressões funcionalmente simuladas, incluindo a instalação do pacote, backup e rollback. Testes auxiliares: `node tools/testar-313.cjs <caminho-do-main.js>` e `node tools/testar-interface-313.cjs <caminho-do-main.js>`.

## Estatísticas e afinidade · 3.1.2

- Estatísticas com painéis simétricos de largura inteira, sem expansão de listas, médias de estrelas por mídia e tema, calendário com degradê suave em dias com mídias igualmente predominantes.
- Seleção independente de perfil nas quatro abas de Estatísticas quando o toggle da outra pessoa está ativo. Desativado, exibe somente o perfil pessoal. Avaliações, afinidades e preferências temáticas nunca são combinadas.
- Comprar preserva as prioridades de continuidade e usa a fase atual além do histórico: notas 4–5 positivas, 3–3,5 moderadas, 0,5–2,5 negativas. O sinal de avaliações recentes tem meia-vida de 45 dias numa janela de 120 dias e pode compor até 45% da afinidade quando há evidência suficiente. A data de consumo ou uma nova avaliação manual informa a fase, não o timestamp de importações retroativas; datas estimadas têm menor peso. Cada coleção ou obra avulsa compõe uma amostra independente.
- Cards de Início com motivos mais curtos, títulos e autoria completos, sem reticências ou tooltip adicional para o motivo. Até 12 atualizações recentes.

## Painel de foco · 3.1.1

- Temas do Oráculo em azul, com indicação de filtro ativo.
- Espaçamento dos ícones de registro, anotação e resenha igual ao dos controles do Oráculo.
- Modelo de afinidade e seleção de compras da 3.1 preservados.

## Afinidade, Comprar e estatísticas · 3.1.0

- Estatísticas em quatro áreas: Visão Geral, Atividade, Acervo e Afinidade; filtros e navegação pelas obras nos gráficos. Acervo distingue Tenho, Wishlist e Concluídas.
- Calendário de consumo: a cor indica a mídia predominante por número de registros de atividade naquele dia; empates combinam as cores, intensidade indica volume e cadastros isolados são neutros.
- Afinidade calculada localmente, com avaliações de obras concluídas, uma amostra independente por coleção ou obra avulsa, separação por pessoa, confiança, preferências explícitas, combinações de temas e aprendizagem por mídia. Quando há ambas as evidências, o peso é de 70% para temas e 30% para autoria.
- Comprar mantém continuidade, conclusão de coleção e favoritos como prioridades. Seleciona até 18 sugestões discricionárias após filtros de mídia/tema, sem preencher a lista com candidatos fracos, respeitando adiamentos e limitando repetição de autor e motivo. Pendências similares têm influência moderada. Ver Mais expande a seleção inteira; não altera a Wishlist.
- Teste reproduzível do modelo: `node tools/testar-afinidade-stat31.cjs /caminho/para/main.js`.

## Interface e temas de coleções · 3.0.2

- Preferências: oito mídias em uma linha no desktop; 4 × 2 em telas intermediárias e 2 × 4 em telas estreitas.
- Seletor de temas compartilhado com a identidade visual do painel. A janela Temas da Coleção permite aplicar temas às obras selecionadas ou trazer temas das obras para a coleção, por frequência, sem atualizar fichas não selecionadas. Até quatro temas manuais; Curto/Longo não são transferidos.
- Testes do diálogo: `node tools/testar-temas-colecoes.cjs /caminho/para/main.js`.

## Temas e duração · 3.0.1

- Corrige o cadastro e a edição de obras e coleções (erro `chosenThemes30 is not defined`) e o editor de resenhas. Temas independentes por ficha, duração no editor correto e recuperação dos campos no rascunho.
- Duração total junto aos indicadores da ficha; aproximação disponível na dica de hover. Curto/Longo permanecem por último nas etiquetas.
- Inclui as novidades da 3.0: taxonomia comum, filtros e buscas temáticas, preferências por aba e mídia, afinidade, estatísticas e classificação automática de comprimento a partir de páginas ou minutos.
- O esquema `phantasmagoria/1` permanece compatível. Consulte [IMPORTAR.md](IMPORTAR.md). A atualização distribui somente o sistema; não inclui a migração individual de fichas do acervo.
- Testes do editor: `node tools/testar-temas.cjs /caminho/para/main.js`.

## Filtros de mídia · 2.13.1

A grade de seleção de mídias em Continuar, Comprar, Lançamentos e Oráculo adapta a largura de Todas as Mídias à quantidade de opções realmente visíveis: ocupa uma célula quando o total incluindo essa opção é par e a linha inteira quando é ímpar. Não deixa células vazias na última linha de duas colunas.

## Mídias · 2.13.0

Abas de mídia: Livros → Mangás → Quadrinhos → Filmes → Anime → Jogos → Outros em Estante, Autores e Coleções. Mangás mantêm rosa (#EF80AD); Quadrinhos (HQ, graphic novel e webtoon) usam magenta (#E36BCE); Anime usa ciano (#65C9E6), distinto de Séries (#71BBA8). Filmes de anime seguem a classificação de anime. Filtros do Oráculo, Continuar, Comprar e Lançamentos e estatísticas distinguem Mangás e Quadrinhos. As categorias persistidas e o protocolo phantasmagoria/1 permanecem compatíveis. Preferências antigas de filtros múltiplos em Quadrinhos passam a incluir ambas; filtros de aba com formato Mangá migram para Mangás, e seleções genéricas continuam em Quadrinhos. As abas reaproveitam preferências de ordenação e acervo e se adaptam à largura do painel. Os SVGs são gerados nas três formas e arquivos personalizados são preservados.

## Rolagem · 2.12.6

A rolagem permanece na mesma obra ou seção durante atualizações, edições e filtros. O painel preserva temporariamente a altura enquanto carrega listas e históricos; a leitura manual tem prioridade sobre a restauração. Ver Mais/Menos não navega nem leva a outra seção. A mudança explícita de aba mantém a navegação normal.

## Início · 2.12.5

Todas as capas de Lançamentos são coloridas, inclusive as futuras, sem alterar o acinzentamento normal da Estante. Afinidade considera os corações da ficha de autoria (70%) e a média de obras concluídas (30%), quando ambas existem. Sem uma das duas avaliações, a outra vale 100%. A média de consumo continua separada por proprietário e ponderada por coleção. O coração é a avaliação compartilhada da própria ficha de autoria. A afinidade é considerada a partir de 4, sem sobrepor a necessidade de continuar, a prioridade de completar coleções ou os favoritos. A ordem Por afinidade em Continuar mantém as obras em andamento primeiro.

## Interface · 2.12.4

Modo **Círculo** para capas, retratos e logotipos, com diâmetro igual ao lado do quadrado e alinhamento central nos cards. A forma é salva na ficha e a máscara não apaga os cantos da imagem. Preencher e Fundo Desfocado continuam disponíveis, com SVGs circulares próprios.

## Autorias · 2.12.3

Opção **Sem retrato** (ou **Sem logotipo** para organizações) no editor de autoria e no Diagnóstico. A marcação suprime a pendência, preserva os anexos e impede a substituição automática; escolher uma imagem desmarca a ausência. O importador respeita `portraitUnavailable: true` sem substituir uma imagem existente.

## Interface · 2.12.2

Capas e retratos quadrados centralizados no espaço vertical dos cards, mantendo a proporção 1:1, os títulos alinhados e as coleções empilhadas.

## Correção do Início · 2.12.1

Corrige a renderização de Lançamentos e restaura Atualizações Recentes. Mantém as ações e filtros independentes. Uma falha isolada no painel de lançamentos não impede a renderização das demais seções.

## Lançamentos · 2.12.0

Datas completas: hoje e até 30 dias após a estreia, enquanto pendente e não adquirido (mídias de acervo). Lançamentos recentes e futuros são coloridos; os recentes exibem rótulos relativos e os próximos mantêm a data e previsão. Datas parciais mantêm a precisão original e obras sem previsão não aparecem. Filtro multicor, relógio de adiamento, recuperação de adiadas, menu Comprar/Marcar como Tenho ou Registrar Progresso quando disponível, seis cartões iniciais expansíveis. Continuar, Comprar e Lançamentos são independentes, inclusive quando indicam a mesma obra.

## Comprar · 2.11.4

Filtro de mídias · Todas as Mídias integra a grade em duas colunas quando completa uma linha; com três mídias disponíveis, o resultado é uma grade 2 × 2.

## Interface · 2.11.3

Ver Mais/Ver Menos · visual mais compacto, com margens verticais reduzidas, inclusive entre as filas do Início e suas divisórias. Área de toque ampliada em telas sensíveis ao toque.

## Início · 2.11.2

Continuar e Comprar · Seis recomendações inicialmente; Ver Mais expande as demais no próprio Início, Ver Menos recolhe. Os botões Ver Mais/Ver Menos do vault não têm seta.

## Início · 2.11.1

Continuar e Comprar · Botões e divisória mais próximos da borda direita dos cartões; áreas de toque preservadas.

## Registro Rápido e Comprar · 2.11.0

Registro Rápido · Excluir ou Substituir Fichas: selecione obras ou coleções, copie um pedido com a identificação exata ou revise diretamente. Coleções podem ser excluídas com ou sem seus componentes exclusivos; autorias, capas e outras referências compartilhadas ficam protegidas. A prévia distingue exclusões, preservações e cadastros, exige confirmação e sinaliza perdas pessoais. Substituições validam o novo cadastro antes da primeira gravação. O diário local permite desfazer e recuperar falhas. Consulte [IMPORTAR.md](IMPORTAR.md).

Comprar · Além das continuações, completar coleções e sugestões por afinidade, recomenda a primeira obra lançada de uma coleção totalmente na Wishlist, com o motivo “Primeiro volume da coleção” ou “Primeira obra da coleção”. Respeita mídia, proprietário, filtros e adiamentos.

Testes automatizados com o plugin local: `node tools/testar-exclusao.cjs /caminho/para/main.js`. Os cenários usam um vault fictício em memória, sem modificar o acervo real.

## Importação e coleções · 2.10.0

Importação · Obras anunciadas e lançadas com metadados incompletos podem ter um estado editorial explícito. Anúncios sem data permanecem nas fichas e coleções; Lançamentos requer uma previsão válida. Registro Rápido permite Corrigir Ordem com IDs, prévia e desfazer, além de acrescentar ou inserir explicitamente obras em coleções existentes. A ordenação deixa de determinar o estado editorial. Autoria compacta: reticências mais próximas; retratos recortados não recebem uma segunda moldura.

## Coleções · 2.10.1

Coleções · Na lista de coleções, nomes extensos de autorias ocupam apenas o espaço restante após reservar a largura natural da publicadora. A publicadora só é abreviada quando seu próprio nome excede o espaço reservado.

## Editor de obras · 2.10.2

Editor de obras · O campo Publicação integra a coluna de metadados, junto ao lançamento, sem deslocar os campos principais nem gerar espaços vazios, inclusive em obras anunciadas sem plataforma.

## Sistema · 2.10.5

Sistema · Conteúdo de demonstração e controle Mostrar/Ocultar Exemplos removidos. Ao abrir o vault atualizado, somente fichas Markdown de tipos reconhecidos com a propriedade phExample161: true são encaminhadas à lixeira local, inclusive exemplos antes ocultos. Fichas reais, anexos e registros não marcados são preservados.

## Autorias · 2.10.6

Autorias · As avaliações voltam à paleta vermelha original em cartões, fichas e janelas de edição. Os corações de proprietário permanecem rosa e as estrelas das obras permanecem douradas.

## Início · 2.10.7

Início · Lançamentos só exibe obras com previsão válida de lançamento (dia, mês ou ano), conforme as regras de publicação existentes. Obras anunciadas sem data permanecem cadastradas e anunciadas, inclusive nas coleções, mas não aparecem nesse painel até receberem uma previsão.

## Início · Continuar e Comprar

Coleções · A autoria com múltiplos nomes ocupa uma só linha, adaptada à largura disponível. Reticências discretas dão acesso à lista completa em uma janela, com os mesmos links para as fichas de autoria. Obras avulsas e coleções com uma única autoria mantêm o visual anterior.

Edição em lote · Janela ampla com seleção de obras à esquerda e alterações à direita, alternáveis em telas estreitas. Campos adicionais aparecem apenas quando necessários, intervalo padronizado, botões de revisão sempre acessíveis e ícone de prancheta com lápis diferente da ordenação. A lógica de correção, seleção e confirmação permanece intacta.

Início · Os relógios de adiamento nos cartões de Continuar e Comprar usam o roxo padrão do painel, independentemente da mídia. Os controles das divisórias continuam inalterados.

Início · Continuar, Comprar e Lançamentos exibem somente a autoria, sem a sigla de idioma. Idiomas continuam registrados e visíveis nos demais contextos.

Início · Comprar mantém as cores como Lançamentos. Continuar e Comprar ganham filtros independentes de mídia com o mesmo seletor do Oráculo, afinidade por autoria calculada com corações e avaliações de obras concluídas de cada proprietário (uma média por coleção), adiamento de 1, 7 ou 30 dias ou até reativar e lista de adiadas à direita do divisor. Afinidade prioriza recomendações da mesma categoria e acrescenta obras avulsas/primeiras obras de coleções disponíveis na Wishlist de autorias com afinidade ≥ 4, sem pular volumes; em Continuar, ordena as próximas obras sem inventar consumo. A ordem Por afinidade também está nas configurações. O foco continua editável no destaque, não nos cartões. Continuar, Comprar e Lançamentos não repetem o formato da obra. Os três cartões usam a mesma hierarquia de título, autoria, linha colorida por mídia e espaçamento; Continuar e Comprar usam autoria e o motivo colorido; durante o consumo, Continuar exibe apenas autoria, contagem compacta (quando aplicável), barra e percentual alinhados; quando não há progresso numérico, exibe “Em andamento” na linha colorida. Preferências ficam no vault, sem alterar fichas, histórico ou acervo.

Início · Continuar inclui a próxima obra pendente disponível na sequência de uma coleção já iniciada, sem pular lacunas nem mostrar itens da Wishlist. Comprar, abaixo de Continuar, recomenda primeiro o item que impede avançar, depois o seguinte à obra em andamento quando ainda não adquirido, o único item que falta para completar uma coleção encerrada e os favoritos avulsos ou início de coleção favorita. Seis recomendações inicialmente, expansíveis com Ver Mais, sem duplicatas; respeita acervo, coração, ordem, lançamentos e pausas/abandono. Os botões reutilizam os links de compra e Marcar como Tenho, sem alterar consumo.

## Registro Rápido e ChatGPT

Em **+ → Registro Rápido**, cole o pacote ou escolha **Abrir JSON**. Confira a prévia e confirme. A seta permite desfazer o último pacote. Para copiar o pedido de correções, toque no robô do **Diagnóstico**. Se quiser ver os IDs na prévia, use **Exportar → Copiar Pedido**. **Copiar Relatório** e **Salvar TXT** geram o relatório descritivo. Para substituir um campo já preenchido, use **Registro Rápido → Corrigir Fichas**. Você pode escolher obras ou uma coleção inteira e trocar apenas as capas. Veja o [formato e a validação](IMPORTAR.md). O painel mantém a busca por título para registrar conclusões.

Obras podem trazer progresso, datas, registros, avaliação, favorito e foco. O consumo é salvo no Histórico da obra. Você pode dizer “li este ano” ou “parei na metade”. Confira a posição e as datas estimadas na prévia. Para corrigir um registro, abra o Histórico. Anunciados inclui publicados e pré-vendas. Toque na quantidade publicada na coleção para ver os detalhes de publicação e consumo, com Total Final nas coleções encerradas. Edite os dados editoriais nas configurações da coleção. O painel prioriza a imagem frontal. Na prévia, deixe desmarcada uma capa com aviso para decidir depois.

Em Início, os cartões de Continuar, Comprar e Lançamentos repartem o espaço de cada linha conforme a largura disponível. Uma última linha incompleta ocupa toda a largura, sem aumentar as capas ou mudar a ordem. No celular, os cartões permanecem em coluna única.

Correções pessoais por JSON e edição em lote em coleções: acervo, consumo, progresso, datas, notas, favoritos, proprietário e histórico. Prévia obrigatória, confirmação para remover registros e desfazer local. Avaliações coletivas preservam notas anteriores por padrão; a média continua automática. No Diário, a capa volta à coluna esquerda sem encobrir o comentário. Consulte [correção pessoal e exemplos](IMPORTAR.md#correção-pessoal-e-edição-em-lote-280).

## Situação das coleções

Uma obra abandonada conta como concluída para a situação e o progresso da coleção, sem mudar a situação ou o histórico individual. As obras abandonadas não ocupam segmentos da barra: seu preenchimento e porcentagem consideram somente os demais títulos. Uma coleção encerrada com todas as obras resolvidas fica Concluída; se todas estiverem abandonadas ou a coleção for abandonada manualmente, mantém Abandonada. Em dia exige que as obras disponíveis estejam concluídas, sem lacunas conhecidas de cadastro ou consumo. Pré-vendas e títulos futuros não impedem Em dia; a data de lançamento, quando definida, prevalece.

No Diagnóstico, autoria sem vínculo oferece a lixeira com confirmação e nova verificação das referências.

Sem publicação definida, uma coleção fica Concluída quando todas as obras conhecidas estão resolvidas, sem lacunas de cadastro ou total final pendente. Em dia é exclusivo de coleções em publicação: todos os títulos disponíveis devem estar resolvidos; pré-vendas não impedem Em dia. Em coleções sem publicação definida ou encerradas, um título futuro conhecido ainda não resolvido mantém a pendência. Abandonos resolvem a situação, mas são excluídos do numerador e do denominador do progresso visual, inclusive do contador dentro da ficha. Publicação, acervo, cadastro e histórico individual mantêm seus totais. O indicador Concluídos da janela de publicação contabiliza apenas obras realmente concluídas.

As fichas e os cartões de coleções exibem apenas indicadores de acervo, situação e progresso, sem recados redundantes de itens fora do acervo, lacunas de cadastro ou numeração. A conferência de propriedades e vínculos continua no Diagnóstico e na organização/cadastro. Acervo é independente da situação de consumo: uma obra comprada continua no acervo ao ser abandonada; os formatos sem acervo não são contados como adquiridos.

## Estatísticas

A nota média e a distribuição das avaliações respeitam o coração e os filtros de mídia e período. Em Tudo, incluem todas as obras avaliadas do acervo visível, mesmo sem histórico; no período selecionado, incluem somente as obras com atividade no período (incluindo cadastros apenas quando esse filtro estiver ativo); a data de edição da nota não interfere. A média tem uma casa decimal, sem modificar os registros de consumo.

## Capas e retratos

A pilha de capas mantém a capa principal (automática ou manual) na frente, seguida pelas demais imagens disponíveis na ordem da coleção, sem duplicar a obra principal. Capas ausentes ou genéricas ficam atrás das reais. A ordem das capas secundárias independe dos filtros, notas e progresso.

Em modo automático, a capa da coleção é a primeira obra em andamento, já lançada, fora da Wishlist e com imagem válida, seguindo a ordem da coleção. Sem essa condição, usa a primeira capa válida de uma obra já lançada, mesmo que pendente, pausada ou concluída; só recorre a anúncios quando não há capa válida de obra lançada. Sem imagens válidas, usa o marcador da primeira obra em andamento elegível ou da primeira lançada, antes dos anúncios. Avaliações, data de edição da ficha e filtros não mudam essa ordem. A ficha, Estante agrupada, Autores e Coleções usam a mesma seleção. Capas personalizadas e capas escolhidas de componentes continuam prevalecendo.

Na edição da coleção, o ícone de imagens permite escolher a capa de uma obra vinculada; acompanha mudanças na capa original, sem duplicar arquivos. Se a obra deixar a coleção, volta à apresentação automática.

A proporção retangular padrão é 5:7 (800 × 1120); Quadrado e Círculo usam 1:1 (800 × 800). Cada forma oferece Preencher ou Fundo Desfocado. A escolha é salva na ficha; o círculo mascara os cantos sem apagá-los do arquivo. As capas antigas são enquadradas automaticamente sem alterar os anexos. Os SVGs padrão das nove mídias têm três composições próprias, escolhidas automaticamente.

## Sinopses

Escreva ou cole o texto no campo **Resumo**. O cadastro, a importação e a edição mantêm a sinopse em branco até você fornecê-la. Em **Diagnóstico → Sem sinopse**, use **Escrever**, adie o aviso ou exporte o relatório. O lote continua buscando dados de edição. As sinopses já salvas são preservadas.

A correção local da CLAMP identifica a edição brasileira de xxxHolic pelos cinco volumes da JBC no acervo do coração. Quando há uma correspondência inequívoca, ajusta esses volumes e inclui Guerreiras Mágicas de Rayearth na Wishlist desse acervo se ainda não estiver cadastrada. Esses textos foram preparados para a correção. O painel busca só as capas por ISBN nessa etapa. Se estiver sem internet, reabra o Obsidian com conexão para concluir o download.

## O coração

Marque uma obra avulsa ou uma coleção inteira como dela. Ligue o coração antes de **Início** para ver os dois acervos juntos. Desligue para ver apenas o seu. Autores em comum continuam visíveis. O filtro vale também para o Diário, o Oráculo e as estatísticas.

Para manter notas, resenhas e históricos independentes, cadastre uma ficha do mesmo título para cada pessoa e marque só a dela. Os corações são rosa. O idioma aparece na ficha e o cartão da Estante dá mais espaço à autoria.

Cada coleção pertence a uma só pessoa. O coração da coleção vale para as obras atuais e futuras. **+ → Da Estante** mostra apenas títulos do mesmo acervo. O **+** também oferece **Nova Obra** e **Em Lote**.

Para transferir só uma obra para o outro acervo, abra **Organizar** na lista numerada à esquerda do **+**. Retire a obra e salve. Ela continua na Estante com a marca anterior. Abra a ficha avulsa e mude o coração.

O coração controla a exibição no painel. Quem tem acesso aos arquivos do vault pode abrir as notas. O Diagnóstico confere o vault inteiro.

## Atualizar

1. Salve os rascunhos. Faça uma cópia completa do vault, inclusive de `.obsidian` e dos anexos. Aguarde o fim da sincronização e feche o vault nos outros aparelhos.
2. Abra **Sistema → Verificar Atualizações → Instalar Atualização**. Confira o destino, confirme e deixe o Obsidian aberto até terminar.
3. Feche e reabra o aplicativo. Confira **Sistema → Documentação** e **Diagnóstico → Testar Funções**. Se partir de uma versão anterior, repita as etapas oferecidas.

Para a primeira instalação, use um vault com o painel e o atualizador configurados. O ZIP do GitHub não substitui o vault nem inclui seus arquivos locais.

## Recuperar

Se os arquivos locais divergirem, o instalador interrompe a atualização. Guarde suas modificações. Em **Sistema → Backup e Recuperação**, confira a versão antes de restaurar e reinicie o aplicativo. O backup do painel cobre o sistema. Para recuperar fichas, anexos ou histórico, use a cópia completa do vault.

## Manutenção

[version.json](version.json) associa cada versão de origem ao próximo [pacote](updates) e ao seu SHA-256. O instalador confere o pacote, os arquivos de origem e o resultado antes de gravar o manifesto por último.

Com Node.js 18 ou posterior, use `node tools/verificar.mjs --completo` no clone inteiro ou `node tools/verificar.mjs` em uma cópia parcial. Antes de publicar, teste a instalação e a recuperação em uma cópia da versão anterior. Envie o pacote e o índice juntos. Mantenha dados privados e backups fora do repositório. Os dados culturais públicos usam exclusivamente `sync/`.

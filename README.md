# Phantasmagoria · Diário

Canal de atualizações do painel para Obsidian. A versão **2.0.1** chega pelo instalador integrado da 2.0.0. Este repositório contém o índice de versões, as atualizações incrementais e a referência do catálogo. As fichas, imagens e anotações pessoais ficam no vault de cada pessoa.

## Atualizar pelo Obsidian

1. Faça uma cópia do vault, incluindo a pasta oculta `.obsidian`. Aguarde a sincronização terminar e feche o vault nos outros aparelhos.
2. Abra **Sistema → Verificar Atualizações**. Confira a versão de destino e toque em **Instalar Atualização → Confirmar**.
3. Mantenha o aplicativo aberto até a confirmação de instalação. Feche o Obsidian por completo e reabra.
4. Confira **Sistema → Documentação · v2.0.1**. Em **Diagnóstico → Testar Funções**, verifique o resultado. Em versões anteriores, repita o processo para cada etapa oferecida.

O arquivo ZIP que o próprio GitHub oferece em **Code** contém este repositório de distribuição. Para uma primeira instalação, use um vault com o painel e o atualizador já configurados.

## Novidades da 2.0.1

- No **Início**, toque em **+** para escolher Obra, Registro Rápido, Coleção, Autor, Pensamento ou Ideia. O menu Adicionar mantém os cartões do painel. Estante, Autores, Coleções, Diário e Cronologia conservam os atalhos de cada área.
- O ✓ em **Continuar**, na **Obra em Foco** e na ficha de uma série pede confirmação do próximo episódio. A gravação verifica se o progresso mudou. O ícone de lista continua disponível para registros com data e comentário.
- O botão **Próximo** da coleção, o atalho de progresso e o **Oráculo** respeitam a sequência dos volumes. Uma edição futura ou uma lacuna interrompe a sugestão de leitura.
- As marcações de **Quero assistir** ficam em **Estante → Cinemateca → Situação**. A atualização remove a tela Minha Fila e o caminho Outros Registros.

## Outros recursos da versão 2

- **Sinopses** automáticas têm até 320 caracteres. O editor permite encurtar, desfazer e manter uma versão manual mais longa.
- **Diagnóstico** filtra por obra, autoria, imagem ou histórico, separa revisão manual e ação automática e restringe os lotes à seleção visível. **A confirmar** mostra dados ainda provisórios.
- **Autoria** distingue criação, adaptação, estúdio e coletivo. Os perfis identificam a imagem quando há crédito ou legenda. As atualizações de episódios preservam títulos já preenchidos.
- **Histórico** dá visibilidade a estimativas e distingue o progresso de um jogo da platina. O atalho para troca de foco passa a ⌘ ⇧ L no iPad e no Mac.
- **Guias** acompanham a atualização. O instalador preserva edições personalizadas que não reconhece. A instalação pública mantém a biblioteca pessoal como está.

## Recuperação

Se a versão local tiver modificações, o instalador interrompe a operação antes de substituir o núcleo. Guarde uma cópia dessas alterações. Em **Sistema → Backup e Recuperação**, confira a versão da cópia e confirme a restauração se necessário. Reinicie o aplicativo após concluir. O backup do sistema cobre os arquivos do painel. Para recuperar obras, anexos ou histórico, use uma cópia completa do vault.

## Manutenção

O índice [version.json](version.json) aponta de cada versão de origem para a seguinte e informa o SHA-256 do arquivo UTF-8 em [updates](updates). O instalador confere o pacote e os arquivos de origem, prepara as substituições e verifica o resultado antes de gravar. O manifesto é gravado por último.

Em um clone com Node.js 18 ou posterior, execute `node tools/verificar.mjs --completo` para conferir a cadeia e os pacotes presentes. Em uma área de preparação que contenha apenas o índice e a atualização mais recente, use `node tools/verificar.mjs`. O verificador avisa sobre etapas históricas ausentes. Antes de publicar, teste a instalação em uma cópia da versão anterior, a restauração e uma interrupção de escrita. Publique o pacote e o índice no mesmo commit.

Somente arquivos de distribuição entram aqui. Mantenha fora do repositório as pastas de conteúdo, os arquivos de configuração pessoal e as cópias de segurança.

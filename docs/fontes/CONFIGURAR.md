# Configurar as Fontes do Catálogo

**Phantasmagoria 9.9.3 · Uso pessoal** · [Fontes e custos](README.md) · [Voltar ao guia do projeto](../../README.md)

As integrações são independentes. Você pode usar o catálogo sem configurar todas elas. O acesso está sujeito às condições e cotas de cada serviço.

| Quero usar | Configuração inicial | Depois |
| --- | --- | --- |
| TMDB | Token de leitura | A marca é obtida automaticamente. O acesso fica salvo enquanto o token for válido. |
| IGDB com renovação automática | Serviço pessoal na Cloudflare | O serviço pede novos tokens à Twitch quando necessário. |
| Google Books | Chave restrita à Books API | Consultar títulos ou confirmar datas pelo ISBN. |
| AniList | Sem chave | Consulta individual de anime ou mangá. |
| IGDB direto | Client ID e token da Twitch | Quando o token vencer, gere outro. |

## Antes de começar

1. No Obsidian, abra **Sistema → Verificar Atualizações** e confirme a versão instalada.
2. Faça o cadastro pelo computador. Use contas suas e guarde os dados de acesso em um gerenciador de senhas. Não envie tokens, segredos, senhas ou capturas deles por mensagem. Não os escreva nas notas do Obsidian.
3. Para testar o Google Books sem abrir uma ficha, use **Sistema → APIs → Google Books → Consultar** depois de configurar a chave.
4. Abra **Sistema → APIs**. Se aparecer **Usar nesta sessão** ao configurar a fonte, atualize o Obsidian para uma versão com [cofre de segredos](https://docs.obsidian.md/plugins/guides/secret-storage). Escolha **Salvar acesso** para manter os dados depois de fechar o Obsidian.

O cofre é local para cada vault e aparelho. Outros plugins desse vault também podem ler os segredos. Use somente plugins de confiança. Os dois perfis do Phantasmagoria no mesmo vault e aparelho compartilham a configuração. Para usar também no iPad, salve o acesso uma vez por lá.

## Google Books sem Vincular Faturamento

1. Na [criação de projeto](https://console.cloud.google.com/projectcreate), entre com sua conta Google pessoal e crie **Phantasmagoria**. Se houver opção de organização, use **Sem organização**. Ignore ofertas de créditos e de avaliação gratuita.
2. Selecione o projeto criado. No menu **Faturamento**, confirme que o projeto está sem conta de faturamento vinculada. Feche o convite para vincular uma conta. Se for obrigatório indicar uma conta, iniciar uma avaliação ou cadastrar cartão, pare aqui. Um alerta de orçamento por si só não limita gastos.
3. Abra a [Books API](https://console.cloud.google.com/apis/library/books.googleapis.com) no mesmo projeto e clique em **Ativar**. Use a API de livros do Google. O acesso só pesquisa volumes públicos.
4. Em [Credenciais](https://console.cloud.google.com/apis/credentials), escolha **Criar credenciais → Chave de API**. Para consultar dados públicos, use uma chave padrão sem conta de serviço. Se o console gerar a chave de imediato, abra a edição da chave.
5. Dê um nome à chave. Em **Restrições de API**, escolha **Restringir chave**, marque apenas **Books API** e salve. O plugin não tem um endereço de site nem um IP fixo para restringir a aplicação. Proteja a chave e revogue-a se ela vazar.
6. No Obsidian, use **Sistema → APIs → Google Books → Configurar**. Cole a chave e clique em **Salvar acesso**. A verificação usa um ISBN de teste. Com **Usar nesta sessão**, a chave expira no aplicativo ao encerrar a sessão. Repita a configuração em cada aparelho.
7. Abra **Consultar** nessa mesma linha. Pesquise um ISBN que conheça. Para preencher uma ficha, use **Completar Dados → Google Books**, confira a edição e selecione os campos vazios. O título de cada resultado leva à página do livro. A marca e esses links ficam nessa tela da API.

Sem chave, o plugin ignora essa fonte. As demais buscas continuam disponíveis. Se o Google recusar a chave, confira o projeto, a ativação e a restrição. Se a cota acabar, aguarde a renovação. Não cole a chave em uma nota, em um pedido de suporte ou no GitHub.

[Conferir faturamento](https://cloud.google.com/billing/docs/how-to/verify-billing-enabled) · [Chaves de API](https://cloud.google.com/docs/authentication/api-keys) · [Acesso a volumes](https://developers.google.com/books/docs/v1/using) · [Apresentação dos resultados](https://developers.google.com/books/branding)

## AniList

Na ficha de um anime ou mangá, use **Completar Dados → AniList** e procure a obra pelo título. A consulta pública dispensa autenticação. Para mangás, o cadastro distingue a obra da edição física. A data de início da série, por exemplo, não preenche a data de publicação do volume.

## 1. TMDB para filmes e séries

### Cadastro inicial

1. Entre no [TMDB](https://www.themoviedb.org/) ou crie sua conta e confirme o e-mail.
2. Abra [Configurações → API](https://www.themoviedb.org/settings/api). Solicite o acesso de desenvolvedor para uso pessoal. Leia os termos antes de aceitar. Se a tela oferecer a escolha, selecione **Developer**.
3. Use **Phantasmagoria** como nome. Se pedirem a finalidade, você pode usar o texto abaixo. Se solicitarem um endereço do projeto, use a URL real do repositório caso seja adequada ao formulário. Não invente um site público nem torne um repositório privado público só para o cadastro.
4. Quando o acesso estiver disponível, localize **API Read Access Token**. É o token longo de leitura. A chave curta de API não preenche esse campo do painel.

> Phantasmagoria is a personal, non-commercial media diary for Obsidian. It uses TMDB to look up films, TV series, credits and Brazilian theatrical release dates for manual review in a private library.

### Salvar no Phantasmagoria

1. Abra **Sistema → APIs** e toque em **Configurar** na linha **TMDB**.
2. Cole o **API Read Access Token** sem a palavra `Bearer` e toque em **Salvar acesso**.
3. Confira se aparece **Salvo**. O plugin busca a [marca oficial](https://www.themoviedb.org/about/logos-attribution) e a mantém no aparelho. Se ela estiver indisponível, verifique a conexão e reabra a consulta. Nenhum arquivo precisa ser escolhido.

### Primeiro teste

1. No Phantasmagoria, abra uma ficha do tipo **Filme**. Um exemplo de busca é **Parasita**.
2. Toque em **Completar Dados → TMDB** ao lado da lupa. Confira o título.
3. Toque em **Consultar**. Se houver candidatos, confira título original, ano e país. Escolha a obra para abrir a prévia. Marque somente o que deseja preencher.
4. Um resultado sem lançamento pode ser legítimo. A busca de cinema exige uma data brasileira de exibição em sala. Um filme estrangeiro não recebe a data de estreia de outro país nesse campo.

[Cadastro](https://developer.themoviedb.org/docs/getting-started) · [Autenticação](https://developer.themoviedb.org/docs/authentication-application) · [Termos de uso e créditos](https://developer.themoviedb.org/docs/faq)

## 2. IGDB para jogos

### Cadastro inicial na Twitch

1. Entre na Twitch e habilite a [autenticação em duas etapas](https://www.twitch.tv/settings/security).
2. Acesse o [console da Twitch](https://dev.twitch.tv/console/apps) e clique em **Register Your Application**. Se o aplicativo já foi registrado, abra **Manage**.
3. Preencha o formulário conforme a tabela. Crie o aplicativo e volte a **Manage**.
4. Guarde o **Client ID**. Clique em **New Secret** para gerar o **Client Secret** do aplicativo novo e guarde-o de forma segura quando aparecer. Se já usa um segredo válido, reutilize-o. Não gere outro a cada consulta.

| Campo | Valor |
| --- | --- |
| Name | Um nome único, por exemplo PhantasmagoriaDiary seguido de um sufixo de sua escolha |
| OAuth Redirect URLs | `http://localhost:3000` e depois **Add**. O IGDB não usa esse redirecionamento no fluxo deste guia. |
| Category | A categoria que melhor descreve o diário pessoal. Se disponível e nenhuma outra servir, use **Other**. |
| Client Type | **Confidential** |

Escolha **uma** das opções a seguir. Em ambas, mantenha o **Client Secret** fora do Phantasmagoria.

### Opção A · Renovação automática

O Worker é um pequeno serviço na sua conta da Cloudflare. Ele recebe o título do jogo e pede ao IGDB os dados da obra. A chave que você gera no Phantasmagoria permite usar esse serviço. O segredo da Twitch fica nos segredos da Cloudflare e o token de aplicativo fica no armazenamento KV. A atualização do painel não cria essa conta nem instala o serviço.

#### Preparar a Cloudflare uma vez

1. Entre no [painel da Cloudflare](https://dash.cloudflare.com/). Mantenha o plano **Workers Free**. Confira os limites de [Workers](https://developers.cloudflare.com/workers/platform/pricing/) e [KV](https://developers.cloudflare.com/kv/platform/pricing/). Não é preciso ativar cobrança para este procedimento.
2. Em **Workers & Pages → Create application**, crie um Worker com **Hello World**. Dê um nome disponível, publique em **Deploy** e copie o endereço HTTPS terminado em `.workers.dev`. Se for solicitado, escolha seu subdomínio.
3. Abra [worker.mjs](../../tools/igdb/worker.mjs) e copie todo o código pelo botão de copiar o arquivo bruto. Em **Edit code**, substitua o exemplo pelo código copiado. Clique em **Deploy**. Mantenha todos os segredos fora do código.
4. Em **Storage & Databases → Workers KV**, crie um espaço chamado `phantasmagoria-igdb`. Volte ao Worker e abra **Bindings → Add binding → KV namespace**. No campo do nome da variável, digite exatamente `IGDB_CACHE`. Selecione o espaço recém-criado e salve. Veja o [guia do KV](https://developers.cloudflare.com/kv/get-started/).

#### Conectar ao painel

1. Em **Sistema → APIs → IGDB → Configurar**, selecione **Renovação automática · Worker pessoal**. Cole o endereço principal do Worker, sem caminho extra. Se houver acesso salvo, use **Alterar**.
2. Toque uma vez em **Gerar e copiar chave**. Guarde essa chave no seu gerenciador de senhas e mantenha a janela aberta. Ela já preencheu **Chave do painel**.
3. Na Cloudflare, entre no Worker e abra **Settings → Variables and Secrets**. Adicione os três itens da tabela abaixo como [Secret](https://developers.cloudflare.com/workers/configuration/secrets/). Confira os nomes e publique as alterações.

| Nome exato | O que colar |
| --- | --- |
| `CHAVE_PAINEL` | Chave copiada do Phantasmagoria |
| `CLIENT_ID` | Client ID do aplicativo registrado na Twitch |
| `CLIENT_SECRET` | Client Secret do mesmo aplicativo |

4. Em **Settings → Triggers** ou **Trigger Events**, adicione um [Cron Trigger](https://developers.cloudflare.com/workers/configuration/cron-triggers/) com a expressão `0 * * * *`. Salve. Ele [valida o acesso na Twitch](https://dev.twitch.tv/docs/authentication/validate-tokens/) a cada hora. A validação não pesquisa jogos nem consulta o vault.
5. Volte ao Obsidian e toque em **Salvar acesso**. Confira o estado **Automático**. Se o serviço tiver acabado de ser publicado, aguarde a propagação das alterações antes de tentar de novo. No iPad, use o mesmo endereço e cole a mesma chave. Não gere outra.

**Teste** · Abra uma ficha **Jogo** e selecione **Completar Dados → IGDB**. Pesquise **Hollow Knight** e confira o resultado antes de preencher. Pode fechar a ficha sem gravar. A cada consulta o serviço verifica o token e solicita outro se necessário. Se você revogar as credenciais do aplicativo ou desativar o serviço, será preciso corrigir a configuração.

### Opção B · Token direto pelo Windows

Em **Sistema → APIs → IGDB → Configurar**, escolha **Token da Twitch**. Se houver acesso salvo, use **Alterar**.

### Gerar o token de aplicativo no computador

O **Client Secret** é usado somente para pedir um token à Twitch. O painel recebe o **Client ID** e o **token de aplicativo**. A senha da conta da Twitch não entra nesse procedimento.

1. No Windows, abra **Windows PowerShell** em uma janela comum. Não é necessário executar como administrador.
2. Copie o bloco inteiro abaixo sem alterar o texto. Cole no PowerShell e pressione Enter. O comando faz uma solicitação ao endereço oficial da Twitch e copia o token retornado para a área de transferência. Ele não salva um arquivo de credenciais.
3. No pedido de credenciais, preencha **Usuário** com o **Client ID** e **Senha** com o **Client Secret**. Não use o login do Windows. Confirme.
4. Aguarde a confirmação de cópia. Cole o resultado no campo de token do IGDB no Obsidian antes de copiar outro texto. Use um computador privado. A área de transferência pode manter um histórico ou sincronizar com outros aparelhos.

```powershell
& {
    $app = Get-Credential -Message 'Usuario = Client ID | Senha = Client Secret do aplicativo Twitch'
    if ($null -eq $app) { return }
    try {
        $dados = @{
            client_id = $app.UserName.Trim()
            client_secret = $app.GetNetworkCredential().Password
            grant_type = 'client_credentials'
        }
        $resposta = Invoke-RestMethod -Method Post -Uri 'https://id.twitch.tv/oauth2/token' -Body $dados -UseBasicParsing -MaximumRedirection 0 -ErrorAction Stop
        if ([string]::IsNullOrWhiteSpace($resposta.access_token)) { throw 'Sem token' }
        Set-Clipboard -Value $resposta.access_token -ErrorAction Stop
        Write-Host 'Token copiado. Cole no campo de token do IGDB no Obsidian.'
    } catch {
        Write-Warning 'Nao foi possivel copiar o token. Confira a rede e os dados do aplicativo antes de tentar de novo.'
    }
}
```

### Salvar e testar

1. Cole o token gerado, sem `Bearer`. Preencha o **Client ID** do mesmo aplicativo e toque em **Salvar acesso**. Confira o estado **Salvo**. Limpe o histórico da área de transferência se estiver ativo.
2. Abra uma ficha **Jogo** e selecione **Completar Dados → IGDB**. Busque **Hollow Knight**.
3. Toque em **Consultar**. Confira desenvolvedora, plataforma e lançamento. A consulta pode recusar uma edição derivada ou não encontrar campos vazios. A data pode ter somente o ano quando for a única precisão segura.
4. Quando o token da Twitch expirar ou for revogado, repita a geração do token com o mesmo aplicativo. Não é preciso registrar outro aplicativo.

[IGDB](https://api-docs.igdb.com/) · [Registro na Twitch](https://dev.twitch.tv/docs/authentication/register-app/) · [Token de aplicativo](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#client-credentials-grant-flow) · [PowerShell](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/invoke-restmethod?view=powershell-5.1)

## Trocar ou remover o acesso

Em **Sistema → APIs**, toque em **Alterar** ao lado da fonte desejada. Salve os novos dados ou escolha **Remover acesso** e confirme. Isso desconecta a fonte neste aparelho. Para invalidar uma credencial exposta, revogue-a no serviço de origem. Para encerrar também o serviço automático, desative o agendamento e remova o Worker e o espaço KV dedicado na Cloudflare.

# Configurar o TMDB e o IGDB

**Phantasmagoria 9.8.5 · Uso pessoal no Windows** · [Fontes e custos](README.md) · [Voltar ao guia do projeto](../../README.md)

Os dois serviços oferecem acesso gratuito para uso pessoal não comercial, sujeito às condições de cada um. Você pode configurar e usar só um deles. Não é preciso contratar um plano do Apify para pesquisar metadados.

## Antes de começar

1. No Obsidian, abra **Sistema → Verificar Atualizações** e confirme a versão instalada.
2. Faça o cadastro pelo computador. Use contas suas e guarde os dados de acesso em um gerenciador de senhas. Não envie tokens, segredos, senhas ou capturas deles por mensagem. Não os escreva nas notas do Obsidian.
3. Para testar uma consulta sem mexer no acervo, inicie uma ficha nova, escolha o formato e preencha só o título. Feche sem salvar ao concluir a conferência.

## 1. TMDB para filmes e séries

### Cadastro inicial

1. Entre no [TMDB](https://www.themoviedb.org/) ou crie sua conta e confirme o e-mail.
2. Abra [Configurações → API](https://www.themoviedb.org/settings/api). Solicite o acesso de desenvolvedor para uso pessoal. Leia os termos antes de aceitar. Se a tela oferecer a escolha, selecione **Developer**.
3. Use **Phantasmagoria** como nome. Se pedirem a finalidade, você pode usar o texto abaixo. Se solicitarem um endereço do projeto, use a URL real do repositório caso seja adequada ao formulário. Não invente um site público nem torne um repositório privado público só para o cadastro.
4. Quando o acesso estiver disponível, localize **API Read Access Token**. É o token longo de leitura. A chave curta de API não preenche esse campo do painel.
5. Na [página oficial de atribuição](https://www.themoviedb.org/about/logos-attribution), obtenha uma marca aprovada do TMDB. O painel aceita **PNG de até 1 MB**. O arquivo fica no dispositivo. Se o site oferecer apenas outro formato, não basta renomear a extensão. Mantenha o desenho e as proporções oficiais.

> Phantasmagoria is a personal, non-commercial media diary for Obsidian. It uses TMDB to look up films, TV series, credits and Brazilian theatrical release dates for manual review in a private library.

### Primeiro teste

1. No Phantasmagoria, abra uma ficha do tipo **Filme**. Um exemplo de busca é **Parasita**.
2. Toque em **Completar Dados → TMDB** ao lado da lupa. Confira o título.
3. Cole o **API Read Access Token** sem a palavra `Bearer`. Selecione o PNG oficial no seletor de arquivo e aguarde a marca aparecer nos créditos.
4. Toque em **Consultar**. Se houver candidatos, confira título original, ano e país. Escolha a obra para abrir a prévia. Marque somente o que deseja preencher.
5. Um resultado sem lançamento pode ser legítimo. A busca de cinema exige uma data brasileira de exibição em sala. Um filme estrangeiro não recebe a data de estreia de outro país nesse campo.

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

### Primeiro teste

1. Abra uma ficha **Jogo** e selecione **Completar Dados → IGDB**. Use um jogo principal, por exemplo **Hollow Knight**.
2. Cole primeiro o token gerado, sem `Bearer`. Depois preencha o **Client ID** do mesmo aplicativo. Limpe os itens sensíveis do histórico da área de transferência se estiver ativo.
3. Toque em **Consultar**. Confira desenvolvedora, plataforma e lançamento. A consulta pode recusar uma edição derivada ou não encontrar campos vazios. A data pode ter somente o ano quando for a única precisão segura.
4. Quando o token da Twitch expirar ou for revogado, repita a geração do token com o mesmo aplicativo. Não é preciso registrar outro aplicativo.

[IGDB](https://api-docs.igdb.com/) · [Registro na Twitch](https://dev.twitch.tv/docs/authentication/register-app/) · [Token de aplicativo](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/#client-credentials-grant-flow) · [PowerShell](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/invoke-restmethod?view=powershell-5.1)

## Próximas consultas

**Lembrar por 30 min neste aparelho** permite reaproveitar o acesso por um período curto após uma busca com resultados. O prazo é do painel. Cada serviço controla a validade do próprio token. Se não marcar a opção, o acesso é descartado ao fechar aquela janela. **Limpar acesso** encerra o reuso local antes do prazo. O plugin não sincroniza as credenciais pelo GitHub. No iPad é preciso fornecer o acesso no próprio aparelho.

As buscas são manuais. Para relatar um problema, informe apenas a etapa, o nome da fonte e o texto do aviso, sem os valores de acesso.

# Avaliação do Flick · Curadoria 9.1

## Conclusão por ciclo · 9.1.7

Depois de conferir a edição em fontes distintas, encerre também os casos sem resultado comercial seguro. Use os campos de identidade e data habituais, status `notFound`, `closed: true` e um `outcome` justificado pela análise. Use `noMatch` para nenhuma correspondência exata, `noReliableOffer` para ausência de oferta confiável, `notReleased` para circulação ainda não iniciada, `insufficientEvidence` para evidência insuficiente depois de esgotadas as fontes aplicáveis, `conflictingEvidence` se houver indicação contraditória e `unavailable` apenas com indisponibilidade comprovada. Não acrescente preço, selo ou veredito. Falha de acesso sem alternativas examinadas é `blocked`. Não repita a mesma página sem nova razão.

`checked` conta análises encerradas, incluindo negativas. `verified` e `closed` na fila discriminam os totais quando há conclusões negativas. O campo `notFound` sozinho continua provisório por compatibilidade. Os desfechos sem classificação não são confirmações de estoque, preço nem raridade. Aplique esta regra também aos lotes manuais. O próximo ciclo reabre a pesquisa.


Envie ao motor um array JSON de decisões. Cada objeto começa pelos campos `profile`, `id` e `identity` **copiados da fila**, `status` e `checkedAt` (instante real UTC ISO 8601 da análise). Não publique estes exemplos sintéticos.

Se a tentativa não resolver o caso, use **somente** esses cinco campos, com `blocked` para acesso impedido, `notFound` para ausência de correspondência exata ou `inconclusive` para evidências insuficientes ou conflitantes. Uma busca vazia não comprova falta de estoque.

## Decisões verificadas

Para `status:"verified"`, acrescente `evidence`, uma lista de objetos `{url,exact:true,signal}`. Cada URL HTTPS corresponde à página específica examinada, sem busca, rastreadores, imagem ou credenciais. Verifique de fato os dados da edição, idioma, ISBN/ASIN, volume, código ou plataforma. Marque `sellerVerified:true` quando confirmar vendedor, reputação, procedência e originalidade em marketplace. Uma oferta usada exige também `goodCondition:true` após verificar a conservação. Os campos booleanos são atestados do Flick. O validador confere a consistência da decisão sem visitar páginas.

### Raridade

Considere a circulação da **edição exata**. Compare variedade de vendedores independentes, estoque comprável novo, distribuição oficial e sinais de descontinuação. Preço alto, edição limitada, importação, pré-venda ou um exemplar avulso não bastam para decidir. Consolide anúncios repetidos do mesmo vendedor e desconsidere meras variações de domínio como confirmação independente. Para jogos digitais, exija um impedimento real de distribuição, como retirada oficial.

Para as decisões da fila mensal, preserve a identidade e a mídia fornecidas pelo motor. Use páginas públicas de produto ou comunicados específicos da edição. Priorize Amazon Brasil, Mercado Livre, Shopee e Estante Virtual para disponibilidade comercial. Uma fonte oficial ou especializada admitida na auditoria não se torna um novo destino de compra.

- **Comum.** Use `verdict:"common"` sem `row` com evidência `signal:"normal"` e `retailStock:true` após confirmar distribuição regular e estoque efetivo. Em marketplace confira o vendedor e inclua `sellerVerified:true`. Uma oferta avulsa ou futura não comprova abastecimento. Para jogo disponível na Steam consulte somente a página oficial do AppID no Brasil.
- **Fora de catálogo ou descontinuado.** Use `verdict:"rare"` com uma `row` e evidência explícita da editora ou do fabricante com `official:true`. O sinal e o motivo da linha devem coincidir, `outOfPrint` ou `discontinued`. Um simples aviso de esgotamento não comprova a retirada.
- **Escassez.** Para `limitedAvailability`, `limitedEdition` ou `importScarcity`, use `verdict:"rare"` com `row` e ao menos duas origens comerciais independentes marcadas `signal:"restricted"`. Informe em cada uma o campo `restriction` com `resaleOnly` para circulação restrita à revenda, `limitedDistribution` para distribuição efetivamente restrita ou `importOnly` para oferta comprovadamente restrita à importação. Não deduza a restrição da simples condição de importado ou de uma tiragem limitada.
- **Independência.** Compare o domínio, o vendedor e a origem do estoque. Para `restricted` em marketplace, confirme o vendedor com `sellerVerified:true` e atribua uma chave local `sellerKey`, como `v1` ou `v2`. Reutilize a chave para o mesmo vendedor, inclusive na loja própria. Se houver estoque comum, use a mesma `stockKey`, como `e1`, nas fontes vinculadas. Se a independência não puder ser demonstrada, procure outra fonte. Nunca use nome, conta ou identificador real nas chaves. As chaves e `restriction` pertencem ao comprovante local. A fila pública mantém apenas as URLs e os sinais permitidos.
- **Conflito.** Confira edição, distribuição e data da fonte quando encontrar evidências incompatíveis. Se o conflito persistir após a pesquisa aplicável, encerre sem veredito com `conflictingEvidence`. Se faltar acesso, mantenha pendente. Não suprima evidência contrária para conseguir um selo.

Em `row`, liste as origens que de fato sustentam a decisão e repita o horário real de `checkedAt`. O exemplo abaixo é sintético.

```json
[{"profile":"me","id":"wExemplo","identity":"identidadeDaFila","status":"verified","checkedAt":"2026-12-28T15:00:00Z","verdict":"rare","evidence":[{"url":"https://panini.com.br/exemplo.html","exact":true,"signal":"outOfPrint","official":true}],"row":{"id":"wExemplo","reason":"outOfPrint","checkedAt":"2026-12-28T15:00:00Z","sources":["https://panini.com.br/exemplo.html"]}}]
```

### Diária

Use horários do dia corrente em São Paulo. Acrescente `defaultChecks` e `observations` conforme CURADORIA.md, sem repetir ID ou perfil nas observações. Todos os preços e fretes são em centavos de BRL.

- Registre uma comparação por URL de `defaults` (array vazio se não houver). Use `status:"available"` com preço e condição `new` ou `used`, `unavailable` com falta de estoque comprovada, ou `unknown` sem preço/condição para lacunas. Cada verificação tem `url` e `checkedAt`. Para monitor confiável atualizado no dia, indique a URL específica em `source` e inclua essa fonte em `evidence` com `monitor:true`. Não a ofereça como destino de compra.
- Exija pelo menos uma observação comprovada. Use `signal:"available"` (ou `normal`) com estoque, preço e condição, ou `signal:"unavailable"` quando a página confirmar que ficou indisponível. Registre apenas fatos. Um preço comum ou indisponibilidade confirmada permite verificação **sem** indicar uma oportunidade.
- Somente para uma oportunidade genuína, acrescente `termsMatched:true` após comparar formas de pagamento equivalentes e `row` do protocolo diário /1, com as ofertas ordenadas. Cada destino exige observação direta idêntica. Descarte a alternativa se um padrão equivalente for mais barato, considerando frete quando confirmado em ambos. Para `deal` e `lowPrice`, use `referencePrice` com `referenceKind` igual a `observed` (histórico real) ou `verifiedComparison` (outra URL comparável nesta rodada). Nunca publique oferta de preço ou usado com padrão desconhecido.
- `rare` exige os mesmos indícios de raridade da auditoria. `restock` exige indisponibilidade anterior do destino ou confirmação oficial independente de restrição. `preorder` exige `specialPreorder:true` tanto para a oferta quanto para a evidência oficial que comprova sua relevância, marcada com `official:true`. Omitir preço de referência sem comparação comprovada.

```json
[{"profile":"me","id":"wExemplo","identity":"identidadeDaFila","status":"verified","checkedAt":"2026-12-28T15:00:00Z","evidence":[{"url":"https://panini.com.br/exemplo.html","exact":true,"signal":"available"}],"defaultChecks":[{"url":"https://panini.com.br/exemplo.html","checkedAt":"2026-12-28T15:00:00Z","status":"available","price":4200,"condition":"new"}],"observations":[{"url":"https://panini.com.br/exemplo.html","store":"Panini","checkedAt":"2026-12-28T15:00:00Z","available":true,"price":4200,"condition":"new"}]}]
```

## Comparações e amostras

- Uma promoção na página oficial da Steam pode usar `standardPrice` em centavos na evidência `official` da edição base. Confira a promoção explícita, o preço normal e o preço final em reais na mesma opção de compra, sem misturar pacotes, DLC ou edição especial. A referência usa `verifiedComparison`.
- Uma edição já comprovada na auditoria mensal vigente permite motivo `rare` quando houver oportunidade real de compra. O estoque e a conservação precisam de confirmação na rodada atual.
- Na revisão integral, o menor preço de um LEGO ou Figure novo na respectiva categoria e perfil pode aparecer com `lowPrice` sem preço riscado. A comparação exige o menor valor verificado da categoria. O limite de uma amostra de cada tipo e as exceções de raridade se aplicam somente ao Início.
- Produza o arquivo de destinos segundo a seção Destinos de compra em CURADORIA.md. Nenhuma oferta pode ficar sem destino correspondente.

## Término de promoção na Steam

Para dispensar uma nova consulta, confira o término específico da oferta na página oficial da Steam Brasil, na mesma opção de compra do jogo base. A linha deve ter motivo `deal` e uma única oferta nova, com o preço integral em `referencePrice` igual ao `standardPrice` da evidência, `referenceKind` igual a `verifiedComparison` e preço promocional menor. A URL é da página `/app/` do jogo. Confira o AppID e os valores em reais. Uma data geral da loja, outro país ou um pacote diferente não comprovam o prazo.

Na evidência local dessa URL, acrescente `steamEndConfirmed: true` com **um** destes campos.

- `steamEndsAt` recebe o instante confirmado convertido para UTC, por exemplo `2027-01-02T18:00:00Z`.
- `steamEndDateBR` recebe apenas a data brasileira confirmada, por exemplo `2027-01-02`, quando faltar o horário. A dispensa termina no início desse dia em São Paulo. O horário comercial permanece desconhecido.

Sem término inequívoco ou se o dia final sem horário já começou, omita todos os campos de prazo e faça a verificação diária. Em caso de término já ocorrido consulte a página de novo antes de qualquer decisão. Nunca informe `validUntil` na entrada. O motor calcula esse limite para a publicação. Se chegar prova de mudança antes do vencimento, use uma decisão verificada posterior com observação nova da mesma URL e a oferta corrigida ou sem destaque. Não repita a decisão para renovar a data.

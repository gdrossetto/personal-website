# GR Web Solutions

Site institucional em português do Brasil para [grwebsolutions.com.br](https://grwebsolutions.com.br/). O Astro gera HTML estático. Só as duas demonstrações na página inicial carregam React, quando entram na área visível. Os exemplos de balcão e cardápio rodam localmente, sem criar contas nem alterar dados de lojas.

## Desenvolvimento

Use o Node 24 indicado em `.nvmrc` e `.node-version`.

```sh
nvm install
nvm use
npm ci
npm run dev
```

- `npm run verify` confere tipos, gera o site e testa as páginas, os links, as demonstrações compiladas e o formulário com provedores simulados.
- `npm run preview` serve o último build estático. Para testar a função local, use `npm run pages` depois do build.
- `npm run artwork` recria a escultura e o cartão de compartilhamento a partir dos scripts em `scripts/`. Os arquivos finais ficam no repositório para evitar renderização em todo deploy.

## Conteúdo

- Edite links, serviços e canais de contato em `src/site.ts`. As URLs dos produtos carregam os parâmetros de campanha da GR. O destino da função de e-mail é fixo em `functions/api/contato.ts`.
- Para publicar um artigo, adicione um arquivo Markdown em `src/content/blog/` com título, descrição, data e categoria, seguindo os exemplos. O nome do arquivo define a URL. A lista e o sitemap são gerados no build.
- O site anterior buscava artigos na API do Strapi em `gabrielrossetto.dev/api/blog-posts`. A API retornou 521 e o repositório do CMS não contém os dados. Os dois textos incluídos aqui são novos. Para importar o histórico, extraia os artigos e imagens de um backup, revise o conteúdo e preserve cada `documentId` como nome de arquivo ou configure um redirecionamento específico. Enquanto isso, a página 404 encaminha o leitor para a lista de artigos.
- O Google Analytics só carrega nos domínios de produção após aceite na opção Cookies do rodapé. O identificador fica em `src/components/Analytics.astro`.

## Cloudflare Pages

O workflow [Deploy GR Web Solutions](.github/workflows/deploy.yml) roda a cada push para `main`. Ele usa a versão do Node indicada em `.node-version`, roda `npm run verify` e publica `dist` e as funções de `functions/` no projeto `grwebsolutions`. O segredo `CLOUDFLARE_API_TOKEN` fica nas configurações do GitHub Actions e precisa da permissão de edição do Cloudflare Pages na conta do projeto.

O formulário padrão prepara uma mensagem local e oferece a opção de copiá-la. O visitante faz o envio no próprio cliente de e-mail. O WhatsApp também está disponível. Para ativar o envio direto, configure as três variáveis abaixo no mesmo ambiente e gere um novo build.

| Variável | Onde configurar | Finalidade |
| --- | --- | --- |
| `PUBLIC_TURNSTILE_SITE_KEY` | Variável do GitHub Actions | Chave pública do widget para os domínios autorizados |
| `TURNSTILE_SECRET_KEY` | Segredo da função | Validação do token, da ação e do domínio |
| `RESEND_API_KEY` | Segredo da função | Chave restrita ao envio no domínio verificado da GR |

O servidor envia de `site@grwebsolutions.com.br` para `contato@grwebsolutions.com.br`, com o endereço do visitante em Reply-To. A chave de envio e o segredo do Turnstile nunca devem ter prefixo `PUBLIC_`. Não publique arquivos de ambiente. Para testes locais, use `.env.local` no build e `.dev.vars` na função. Não há banco de dados para os pedidos.

Antes da publicação, valide a versão móvel, a caixa de entrada de destino, os links dos produtos e a origem da campanha. O modo de envio direto só deve indicar sucesso após o provedor retornar o ID da mensagem.

## Imagens

As fotos do cardápio de exemplo são cópias WebP locais de imagens do Unsplash. Fontes originais de [café](https://images.unsplash.com/photo-1509042239860-f550ce710b93), [croissant](https://images.unsplash.com/photo-1555507036-ab1f4038808a) e [sobremesa](https://images.unsplash.com/photo-1551024506-0bccd828d307). As fontes Geist e Instrument Serif são servidas pelo próprio site via Fontsource.

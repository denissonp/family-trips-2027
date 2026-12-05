# Chalé de Natal 2026, versão compartilhada no Vercel

Site em português BR para planejar as refeições do chalé, com os dados
compartilhados entre todas as pessoas. Qualquer alteração feita por qualquer
pessoa, em qualquer aparelho, fica salva no servidor e aparece para todo
mundo depois de entrar com a senha.

O site é só o chalé, sem endereço, nome ou localização. Na tela de entrada
não há datas nem quantidade de pessoas e idades.

## Como funciona

A página em `public/index.html` é o site já testado, com uma camada de
sincronização: ao entrar, ela busca o estado no servidor; a cada mudança,
ela salva o estado no servidor e mantém uma cópia no navegador como reserva.

A API em `api/state.js` guarda o estado inteiro em um objeto no Vercel Blob,
no caminho `chale-natal-2026/state.json`. Só lê e grava quem enviar a senha
do site no cabeçalho `x-senha`. O último a salvar vence, por isso duas
pessoas editando ao mesmo tempo podem sobrescrever uma a outra. O site
busca a versão mais recente a cada 30 segundos e tem o botão Atualizar dados
no topo.

## O que criar no Vercel, depois da autorização de equipe

1. Projeto novo chamado `chale-natal-2026`, sem framework, a partir desta
   pasta.
2. Loja Blob chamada `chale-natal-2026`, acesso público, região `yul1`.
   A loja é pública para o servidor conseguir ler o objeto, mas a leitura e
   a gravação passam pela API, que exige a senha do site. O endereço do
   objeto não aparece na página.
3. Variável de ambiente `BLOB_READ_WRITE_TOKEN`, com o token de leitura e
   escrita da loja Blob, para Production.
4. Variável de ambiente `CHALE_SENHA`, com a senha de entrada do site.
   Sem ela, a API recusa tudo. Não há mais senha escrita no código, a
   página confere a senha no servidor, em `/api/auth`, e a API confere
   a mesma senha em cada leitura e gravação.
5. Deploy em Production e teste: entrar com a senha, marcar um item como
   comprado e lançar um custo, recarregar a página e confirmar que a
   mudança continua lá, depois abrir em outro navegador e confirmar que
   aparece igual.

## Bloqueio conhecido em 4 de dezembro de 2026

As chamadas do conector Vercel para criar o projeto e para criar a loja
Blob retornaram 403, sem autorização para o escopo `idenissonp-7905`,
equipe `team_MqwwYlOPHnhBjptVbrTTt4Md`. A orientação retornada foi chamar
`authorize_team_access`, mas essa ferramenta não existe no catálogo do
conector, e nenhuma ferramenta retornou um link de autorização. Por isso
este projeto está pronto para deploy, mas ainda não foi publicado. Assim
que o acesso à equipe for liberado, basta criar o projeto e a loja Blob
acima e fazer o deploy desta pasta.

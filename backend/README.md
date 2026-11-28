# Backend do Massa Mia (Back4App)

Arquivos que configuram o **app novo** do Back4App usado por este aplicativo:

| Arquivo | Para que serve |
| --- | --- |
| `main.js` | Validações do servidor (`beforeSave`/`afterDelete` de Produto, Pedido, Evento e ItemProduto) |
| `relatorios.js` | As 9 Cloud Functions `pergunta1..9` usadas pela tela de Relatórios |
| `cloud-code-unico.js` | Junção de `main.js` + `relatorios.js` num só arquivo, para quando o painel só publica um arquivo por Deploy |
| `seed.js` | Popula o banco com os dados de exemplo (15 produtos, 160 pedidos, 40 eventos, 232 itens) |
| `chaves.js` | Lê `.env.local` e `.env.seed.local` e coloca as chaves em `process.env` |
| `semear.js` | Atalho: `node backend/semear.js` |
| `finalizar-back4app.js` | Cria as colunas `papel`/`nome` em `_User` e marca a conta do proprietário |

## 1. Chaves

- `.env.local` (na raiz): `EXPO_PUBLIC_PARSE_SERVER_URL`, `EXPO_PUBLIC_PARSE_APP_ID`, `EXPO_PUBLIC_PARSE_JS_KEY` — são as chaves públicas do app.
- `.env.seed.local` (na raiz, ignorado pelo git): só `PARSE_MASTER_KEY`, usada pelos scripts administrativos. Modelo em `.env.seed.example`.

A Master Key **nunca** entra no app: ela só existe nesse arquivo local.

## 2. Dados de exemplo

```bash
node backend/semear.js
```

O script se recusa a gravar se já existirem pedidos, então rodar duas vezes não duplica nada.

## 3. Contas e papel de proprietário

As contas de teste do README (`proprietario` e `funcionario`, senha `massa123`) podem ser criadas pelo app em **Criar conta** ou pela API. Como o cadastro pelo app sempre cria funcionário, a marcação do proprietário é feita aqui:

```bash
node backend/finalizar-back4app.js
```

O script cria as colunas `papel` e `nome` na classe `_User` (a criação de coluna exige Master Key) e grava `papel = proprietario` na conta `proprietario`. Alternativa manual: Back4App › Database › Browser › `_User` › criar a coluna `papel` (String) e preencher `proprietario`.

## 4. Cloud Code

O app chama `/functions/pergunta1..9`, que só existem depois de publicar `main.js` e `relatorios.js` no Cloud Code **deste** app:

1. Back4App › seu app › **Cloud Code** › **Functions** (aba *Cloud*).
2. Abra o `main.js` que já aparece na árvore e substitua todo o conteúdo pelo `backend/main.js` deste repositório.
3. Crie um arquivo novo, no mesmo nível, chamado `relatorios.js`, e cole o conteúdo de `backend/relatorios.js` (o `main.js` faz `require('./relatorios.js')`, então os dois precisam estar na mesma pasta).
4. Clique em **Deploy** e espere o status ficar verde.

> **Se o painel publicar só um arquivo por vez** (a versão sobe apenas com o `main.js` ou apenas com o `relatorios.js`), use a versão única `backend/cloud-code-unico.js`: é a junção dos dois, já sem o `require`. Cole o arquivo inteiro no `main.js` do painel e faça o Deploy.

Conferindo pela API:

```bash
curl -X POST https://parseapi.back4app.com/functions/pergunta1 \
  -H "X-Parse-Application-Id: SEU_APP_ID" \
  -H "X-Parse-JavaScript-Key: SUA_JS_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Sem o Cloud Code publicado, essa chamada não responde (fica pendurada) e a tela de Relatórios do app não carrega.

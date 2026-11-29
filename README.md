# 🍕 Massa Mia — App de Gestão de Pizzaria

**Do site em Next.js para um aplicativo mobile com Expo e React Native.** Projeto acadêmico da disciplina de **Web Mobile**: o funcionário registra e corrige as vendas do salão pelo celular, e o proprietário acompanha as vendas e os indicadores do negócio — tudo salvo em um banco na nuvem (Back4App), com login de verdade.

![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-443E38?style=for-the-badge)
![Back4App](https://img.shields.io/badge/Back4App-32A07A?style=for-the-badge&logo=back4app&logoColor=white)
![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow?style=for-the-badge)

➡️ **[Demonstração](#-demonstração)** · **[Contas de teste](#-contas-de-teste)** · **[Como rodar localmente](#-como-rodar-localmente)** · **[Versão web anterior (Next.js)](https://massa-mia.vercel.app)**

## 🎬 Demonstração

| Acesso                                                   | Link                                                 |
| -------------------------------------------------------- | ---------------------------------------------------- |
| 📱 App publicado no Expo (QR Code — update over-the-air) | [massa.mia.expo.app](https://expo.dev/preview/update?message=lib&updateRuntimeVersion=1.0.0&createdAt=2026-11-24T23%3A56%3A53.513Z&slug=exp&projectId=ad246661-26a3-4684-81bd-40d683f9ac61&group=5da199fc-880c-4513-ae72-82687a26923f)                      |
| 📺 Vídeo no YouTube (até 4 min, com o CRUD de vendas)    | https://youtube.com/shorts/zGk1gHMk6L8?feature=share                         |
| 🌐 Versão web anterior (Next.js)                         | [massa-mia.vercel.app](https://massa-mia.vercel.app) |

Para abrir o app publicado, instale o **Expo Go** no celular e leia o QR Code da página do link acima.

## 🔑 Contas de teste

Use estas contas para entrar no app (valem também para o link publicado no Expo):

| Área         | Usuário        | Senha      |
| ------------ | -------------- | ---------- |
| Proprietário | `proprietario` | `massa123` |
| Funcionário  | `funcionario`  | `massa123` |

Na tela inicial, toque em **Proprietário** ou **Funcionário** e entre com a conta da mesma área — se a conta for de outra área, o app avisa. Na área do funcionário também dá para criar uma conta nova em **Criar conta**.

## 🎯 O projeto

O Massa Mia nasceu como um programa Java no terminal, virou um site em Next.js na atividade anterior e agora ganha sua **versão mobile com Expo (React Native)**. O objetivo é resolver a principal limitação do site, pensado para computador: garçons, atendentes e o proprietário passam a usar o sistema direto pelo celular. O app usa um **projeto novo no Back4App**, para o qual as classes e o Cloud Code da versão web foram portados.

| Versão web (atividade anterior) 💻              | Versão mobile (esta atividade) 📱                                     |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| Next.js + Mantine, pensada para telas grandes   | Expo + React Native, pensada para o celular                           |
| Login de demonstração com usuário e senha fixos | Login, cadastro e logout de verdade no Back4App, com perfis de acesso |
| Tabelas com ordenação pela URL                  | Listas em cartões, com puxar para atualizar                           |
| Server Actions do Next.js                       | Estado global com Zustand e chamadas à API REST do Parse              |

## ✨ Funcionalidades

**Acesso**

- 🔐 **Login e logout** integrados ao Back4App, com a sessão salva no aparelho — reabrir o app não pede login de novo.
- 📝 **Criar conta** de funcionário, com confirmação de senha.
- 🛡️ **Rotas protegidas** — sem login, as telas internas voltam para o início; cada conta só entra na área do seu perfil.

**Área do funcionário**

- 🧾 **Registrar venda** — cliente, data, forma de pagamento, status, avaliação (ou motivo do cancelamento) e itens do cardápio, com **total calculado ao vivo**.
- 📋 **Vendas registradas** — lista em cartões com itens, status, total e avaliação em estrelas; cada venda pode ser **editada** ou **removida** (com confirmação).

**Área do proprietário**

- 💰 **Vendas** — consulta e edição das vendas do restaurante.
- 📊 **Relatórios** — os 9 indicadores do negócio calculados no Cloud Code: faturamento, ticket médio, eventos com buffet, sabores mais servidos, receita e consumo por dia da semana e satisfação média.

**Detalhes**

- ✅ **Validação em camadas** — os formulários conferem os campos e o Cloud Code do Back4App confere de novo.
- 🏷️ **Status em etiquetas coloridas** — _Servido_ e _Cancelado_ com leitura imediata.
- 🛟 **Estados de tela** — carregando, lista vazia e erro com "tentar novamente": sem internet ou sem dados, o app avisa em vez de quebrar.

## 🗺️ Requisitos da atividade

| Status | Requisito                             | Onde                                                                                                                                                  |
| ------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| ✅     | Expo Router                           | `src/app/` — grupos `auth` e `(privado)` com layouts que protegem as rotas e rota dinâmica `vendas/[id]`                                              |
| ✅     | Estado global                         | Zustand: `src/store/auth.ts` (sessão, salva com AsyncStorage) e `src/store/dados.ts` (vendas, produtos e relatórios)                                  |
| ✅     | Home e telas da equipe                | Início, login, criar conta, painel do funcionário, painel do proprietário, vendas, registrar venda, editar venda e relatórios                         |
| ✅     | Interação                             | Campos de texto, seletores, campo de data, botões, puxar para atualizar e diálogo de confirmação                                                      |
| ✅     | CRUD completo de 1 entidade           | **Venda** (`Pedido`): criar em `funcionario/vendas/nova`, listar e remover em `vendas`, editar em `vendas/[id]`                                       |
| ✅     | Exibição de mais 1 entidade           | **Produto**: o cardápio aparece no seletor de itens da venda                                                                                          |
| ✅     | Relacionamento                        | **ItemProduto** liga `Pedido` e `Produto`: itens de cada venda na lista e nos formulários                                                             |
| ✅     | Autenticação (login, logout, sign up) | `src/app/auth/` + `src/lib/auth.ts` (rotas `/login`, `/users` e `/logout` do Parse)                                                                   |
| ✅     | Estilização                           | Kit de componentes próprio em `src/components/ui` e tema em `src/theme` (cores do site, fontes Fredoka e Nunito)                                      |
| 🚧     | Tela Sobre                            | Não implementada                                                                                                                                      |
| 🚧     | Eventos (agendar e listar)            | A lógica existe em `src/lib/backend.ts`, mas as telas não foram feitas; os cartões de eventos do painel avisam que a função ainda não está disponível |

## 🖼️ As telas

| Tela                        | Rota                       | Arquivo                                         |
| --------------------------- | -------------------------- | ----------------------------------------------- |
| Início — "Quem vai entrar?" | `/`                        | `src/app/index.tsx`                             |
| Login                       | `/auth/login`              | `src/app/auth/login.tsx`                        |
| Criar conta                 | `/auth/cadastro`           | `src/app/auth/cadastro.tsx`                     |
| Painel do funcionário       | `/funcionario`             | `src/app/(privado)/funcionario/index.tsx`       |
| Registrar venda             | `/funcionario/vendas/nova` | `src/app/(privado)/funcionario/vendas/nova.tsx` |
| Painel do proprietário      | `/proprietario`            | `src/app/(privado)/proprietario/index.tsx`      |
| Relatórios                  | `/proprietario/relatorios` | `src/app/(privado)/proprietario/relatorios.tsx` |
| Vendas                      | `/vendas`                  | `src/app/(privado)/vendas/index.tsx`            |
| Editar venda                | `/vendas/[id]`             | `src/app/(privado)/vendas/[id].tsx`             |

## 🧠 Arquitetura

As telas não falam direto com o banco: elas usam os **stores do Zustand**, que chamam a camada de serviços em `src/lib`. Toda requisição passa por `src/lib/parse.ts`, que monta o `fetch` com as chaves públicas (`EXPO_PUBLIC_*`) e o token da sessão.

```mermaid
flowchart LR
    A["📱 Telas<br/>Expo Router"] -->|"ações e leituras"| S["🧠 Zustand<br/>store/auth · store/dados"]
    S --> B["src/lib/auth.ts<br/>src/lib/backend.ts"]
    B --> P["src/lib/parse.ts<br/>fetch + chaves + sessão"]
    P -->|"API REST (HTTPS)"| C["☁️ Back4App"]
    C --> D["Cloud Code<br/>validações e 9 relatórios"]
    D --> E[("🗄️ _User · Produto · Pedido<br/>ItemProduto · Evento")]
```

- **`store/auth.ts`** guarda o usuário logado e salva a sessão no aparelho; se o servidor recusar o token (sessão expirada), o app volta para o início.
- **`store/dados.ts`** guarda vendas, cardápio e relatórios e busca a lista de novo depois de cada gravação, então a tela sempre mostra o que está no banco.
- **Cloud Code** (`backend/main.js` e `backend/relatorios.js`) centraliza as regras: numeração automática das vendas, status e datas válidas, remoção em cascata dos itens de uma venda apagada e os 9 relatórios.

## 🗄️ Modelo de dados

| Classe        | O que guarda                                  | Destaques                                                 |
| ------------- | --------------------------------------------- | --------------------------------------------------------- |
| `_User`       | Contas de acesso                              | `papel` (`proprietario` ou `funcionario`) e `nome`        |
| `Produto`     | Cardápio: pizzas e bebidas                    | Categoria, tamanho e preço                                |
| `Pedido`      | Venda do salão                                | Número automático, status, avaliação e forma de pagamento |
| `ItemProduto` | Item de uma venda (ou do buffet de um evento) | Ponteiro para o `Produto` e preço do momento da venda     |
| `Evento`      | Eventos com buffet                            | Usado nos relatórios                                      |

## 🛠️ Tecnologias

| Camada         | Tecnologia                                                                                |
| -------------- | ----------------------------------------------------------------------------------------- |
| App            | **Expo SDK 58**, React Native 0.88 e React 19                                             |
| Linguagem      | **TypeScript**                                                                            |
| Navegação      | **Expo Router** — uma rota por arquivo em `src/app/`, com rotas tipadas                   |
| Estado global  | **Zustand 5** + `persist` com AsyncStorage                                                |
| Estilo         | `StyleSheet` + kit de componentes próprio; fontes Fredoka e Nunito (`@expo-google-fonts`) |
| Banco e regras | **Back4App** (Parse Server): API REST + Cloud Code                                        |
| Publicação     | **EAS Update** (atualização over-the-air, aberta pelo Expo Go)                            |

## 🚀 Como rodar localmente

1. **Instale as dependências**

   ```bash
   npm install
   ```

2. **Configure o Back4App** — crie o `.env.local` com as chaves (veja a seção abaixo).

3. **Rode o app**

   ```bash
   npx expo start -c
   ```

   Leia o QR Code com o **Expo Go**. Se o celular estiver em outra rede, use `npm run goTunnel`.

## ☁️ Configurando o Back4App

O app usa um **app próprio** no Back4App (o banco da versão web não é reaproveitado).

1. **Chaves de acesso** — copie o `.env.example` para `.env.local` e preencha com as chaves do app no Back4App (_App Settings › Security & Keys_):

   ```env
   EXPO_PUBLIC_PARSE_SERVER_URL=https://parseapi.back4app.com
   EXPO_PUBLIC_PARSE_APP_ID=sua_application_id
   EXPO_PUBLIC_PARSE_JS_KEY=sua_javascript_key
   ```

   O prefixo `EXPO_PUBLIC_` é obrigatório: sem ele o Expo não leva a variável para o app. Use só as chaves públicas (Application ID e JavaScript Key) — a **Master Key nunca** entra no app.

2. **Reinicie o Expo** limpando o cache, para ele ler as variáveis novas: `npx expo start -c`.

3. **Cloud Code e dados de exemplo** — publique `backend/main.js` e `backend/relatorios.js` no Cloud Code e, se quiser dados de exemplo (15 produtos, 160 pedidos e 40 eventos), rode `node backend/semear.js`. O passo a passo está em [`backend/README.md`](backend/README.md).

4. **Conta de proprietário** — o cadastro pelo app sempre cria funcionário. Para ter um proprietário, rode `node backend/finalizar-back4app.js`, que cria as colunas `papel` e `nome` em `_User` e marca a conta `proprietario`. Alternativa manual: _Database › Browser › `_User`_, crie a coluna `papel` (tipo **String**) e preencha `proprietario` (tudo minúsculo e sem acento).

5. **Coluna `nome`** — se o cadastro der erro de permissão (`addField`), crie em `_User` a coluna `nome` (tipo **String**).

6. **Publicação** — o `eas update` grava as chaves no app publicado, então o `.env.local` precisa existir na máquina de quem publica.

## 👥 Equipe

| Nome                                   | RA     | GitHub                                              |
| -------------------------------------- | ------ | --------------------------------------------------- |
| Camila Danielle Ramos Torquato         | 854556 | [camilatorquato](https://github.com/camilatorquato) |
| Heitor Farias Santos                   | 853409 | [heitorfariass](https://github.com/heitorfariass)   |
| Maria Clara Ribeiro Neves de A. Angelo | 854922 | [mclararn16](https://github.com/mclararn16)         |
| Nina Lira Henriques de Araújo          | 854887 | [ninalira](https://github.com/ninalira)             |
| Rielly Luiza Duarte da Silva           | 854571 | [rluizaduarte](https://github.com/rluizaduarte)     |

## 📄 Licença

Este projeto está sob a licença [MIT](LICENSE) — sinta-se livre para estudar, reproduzir e adaptar.

---

Feito com 🍕 por estudantes que acreditam que software bom é software que resolve o problema de verdade.

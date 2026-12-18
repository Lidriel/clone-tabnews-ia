[NEXTJS__BADGE]: https://img.shields.io/badge/Next.js-000?style=for-the-badge&logo=nextdotjs&logoColor=white
[REACT__BADGE]: https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black
[TYPESCRIPT__BADGE]: https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white
[POSTGRES__BADGE]: https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white
[VITEST__BADGE]: https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white
[ESLINT__BADGE]: https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white
[PRETTIER__BADGE]: https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black
[NODEJS__BADGE]: https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white

<p align="center"> <img src="./app/icon.svg" alt="logo" width="100px" >
<h1 align="center" style="font-weight: bold;">clone-tabnews-ia</h1>
<div align="center">

![NEXTJS][NEXTJS__BADGE]
![REACT][REACT__BADGE]
![TYPESCRIPT][TYPESCRIPT__BADGE]
![POSTGRES][POSTGRES__BADGE]
![VITEST][VITEST__BADGE]
![ESLINT][ESLINT__BADGE]
![PRETTIER][PRETTIER__BADGE]
![NODEJS][NODEJS__BADGE]

</div>

<p align="center">
 <a href="#about">Sobre</a> • 
 <a href="#dependencies">Dependências</a> • 
 <a href="#getting-started">Como executar</a> • 
 <a href="#features">Funcionalidades</a> • 
 <a href="#api">API</a> • 
 <a href="#contribute">Contribuição</a>
</p>

<h2 id="about">📌 Sobre</h2>

O **clone-tabnews-ia** é uma reconstrução do [TabNews](https://tabnews.com.br) feita durante o [curso.dev](https://curso.dev) com o auxílio de agentes de IA.

O objetivo é reconstruir as principais funcionalidades do TabNews — um espaço na internet para quem trabalha com tecnologia consumir conteúdos com valor concreto — como, por exemplo, cadastro de usuários, publicação de conteúdos, votação e comentários.

O projeto está em desenvolvimento. No estado atual, a aplicação conta com uma página inicial "Em Construção..." — que exibe o total de conteúdos publicados no TabNews oficial — e uma rota de status da API que verifica a conexão com o banco de dados PostgreSQL.

- **Status do projeto:** em desenvolvimento
- **Link em produção:** ainda não publicado
- **Repositório:** https://github.com/Lidriel/clone-tabnews-ia

<h2 id="dependencies">⚙️ Dependências</h2>

Aplicação fullstack única em **Next.js 16** (App Router) com **React 19** e **TypeScript** em modo estrito. O frontend, a API e o acesso ao banco vivem na mesma pasta `app/`; os testes E2E ficam em `tests/`. O banco é **PostgreSQL 19.0**, acessado diretamente com o pacote `pg` (sem ORM).

As dependências completas e suas versões estão em [`package.json`](./package.json). Principais ferramentas: **Vitest** (testes), **ESLint** e **Prettier** (qualidade de código), **Husky** + **lint-staged** (pre-commit).

**Ambiente**

- Node.js: 24 (versão usada na CI)
- npm: 11 (incluído no Node.js 24)
- PostgreSQL: 19.0 (via Docker Compose localmente e container de serviço na CI)

**Observações**

- O layout define `lang="pt-BR"`; todo o texto da interface está em português.
- O alias `@/*` aponta para a raiz do repositório (`tsconfig.json`).
- O pacote `pg` é usado diretamente (sem ORM); o pool é armazenado no `globalThis` em desenvolvimento para não recriar conexões a cada hot reload.
- O deploy é feito na Vercel; as variáveis de ambiente de produção são gerenciadas fora do repositório.

<h2 id="getting-started">🚀 Como executar</h2>

```bash
git clone https://github.com/Lidriel/clone-tabnews-ia.git
cd clone-tabnews-ia
npm install
```

Crie o arquivo `.env.development` na raiz (ele é ignorado pelo Git) com as credenciais do PostgreSQL local:

```dotenv
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=local_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=local_password
```

Suba o banco de dados local e inicie o servidor de desenvolvimento:

```bash
docker compose up -d
npm run dev
```

Acesse http://localhost:3000 no navegador.

**Scripts principais**

- `npm run dev` — inicia o servidor de desenvolvimento.
- `npm test` — gera o build e roda a suíte Vitest contra o servidor de produção real (exige o Docker rodando; o servidor de teste usa a porta `3100`, configurável via `TEST_PORT`).
- `npm run lint` e `npm run format:check` — verificam ESLint e Prettier.
- Demais scripts (`build`, `start`, `format`) estão no `package.json`.

**Observações**

- Nunca execute os testes com a `DATABASE_URL` de produção definida: ela tem precedência sobre as variáveis `POSTGRES_*`.
- Em produção (Vercel), configure `DATABASE_URL` com a string de conexão do banco gerenciado e, caso o provedor exija SSL (ex.: Neon), `POSTGRES_SSL=true`.

<h2 id="features">📜 Funcionalidades</h2>

Principais funcionalidades implementadas até o momento:

| Funcionalidade                 | Descrição                                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| <kbd>Página inicial</kbd>      | Exibe o título "Em Construção...", a descrição do projeto e um link para o TabNews oficial.                                                      |
| <kbd>Efeito de confetes</kbd>  | Dispara uma animação de confetes ao carregar a página inicial (<kbd>react-confetti</kbd>), desativada quando o sistema prefere menos movimento.  |
| <kbd>Contador do TabNews</kbd> | Busca o total de conteúdos publicados na API pública do TabNews (cache de 60s e timeout de 5s) e exibe uma mensagem de fallback em caso de erro. |
| <kbd>Tema claro/escuro</kbd>   | Acompanha a preferência do sistema (`prefers-color-scheme`).                                                                                     |
| <kbd>API de status</kbd>       | Rota <kbd>GET /api/v1/status</kbd> que reporta a data atual e o estado do banco de dados.                                                        |
| <kbd>Página 404</kbd>          | Retorna 404 para endereços inexistentes.                                                                                                         |
| <kbd>Testes E2E</kbd>          | Testes automatizados contra o servidor de produção e o banco real, executados localmente e na CI.                                                |

<h2 id="api">🔌 API</h2>

Rotas de API sob `/api/v1`, implementadas como Route Handlers do Next.js.

| Método | Rota             | Descrição                                                              |
| ------ | ---------------- | ---------------------------------------------------------------------- |
| GET    | `/api/v1/status` | Retorna a data atual e as informações de conexão com o banco de dados. |

#### GET `/api/v1/status`

- **Request Payload:** nenhum corpo necessário.
- **Headers da resposta:** `Cache-Control: no-store`.
- **Response Payload (`200`):**

  ```json
  {
    "updated_at": "2026-12-18T16:00:00.000Z",
    "dependencies": {
      "database": {
        "version": "PostgreSQL 19.0",
        "max_connections": 100,
        "opened_connections": 1
      }
    }
  }
  ```

  - `updated_at`: data/hora atual do banco em ISO 8601 (UTC).
  - `version`: saída da função `version()` do PostgreSQL (pode variar conforme o provedor).
  - `max_connections`: valor máximo de conexões configurado no banco.
  - `opened_connections`: número de conexões abertas no banco atual.

- **Quando o banco está indisponível (`503`):**

  ```json
  {
    "error": "database_unavailable"
  }
  ```

  A resposta de erro não expõe detalhes internos (credenciais, host, stack trace).

**Variáveis de ambiente do banco**

- As credenciais locais (`POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`) já aparecem no `.env.development` acima.
- `DATABASE_URL`: string de conexão completa; quando definida, tem precedência sobre as variáveis `POSTGRES_*`.
- `POSTGRES_SSL`: `true` habilita SSL, `false` desabilita; quando ausente, o padrão é desligado.

**Estrutura do banco de dados**

Ainda não há tabelas próprias nem migrações no projeto. As consultas atuais usam apenas catálogos e views nativas do PostgreSQL (`pg_settings`, `pg_stat_activity` e as funções `now()` e `version()`).

<h2 id="contribute">📫 Contribuição</h2>

Contribuições são bem-vindas!

1. Faça um fork do repositório e clone o seu fork.
2. Crie uma branch: `git checkout -b feat/nome-da-feature`.
3. Implemente e valide com `docker compose up -d`, `npm test`, `npm run lint` e `npm run format:check`.
4. Faça o commit e o push para o seu fork, depois abra um Pull Request descrevendo as mudanças (e anexando capturas de tela, se houver alteração de interface).

No `pre-commit`, o Husky executa o `lint-staged` (ESLint + Prettier) nos arquivos alterados. O workflow de CI (`.github/workflows/ci.yml`) roda ESLint, Prettier e Vitest em todo pull request.

**Diretrizes**

- **Padrão de código:** siga o ESLint e o Prettier configurados no projeto (aspas duplas, ponto e vírgula e trailing commas).
- **Commits:** use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) no formato `type: descrição curta` (ex.: `fix: corrige alinhamento do botão`, `feat: adiciona página de perfil`).
- **Testes E2E:** toda rota (páginas e rotas de API) deve ter um teste E2E que rode contra o servidor e o banco reais — sem mocks de banco ou de HTTP.
- **Pull Request:** mantenha a branch atualizada com a `main`, garanta que lint, formatação e testes passam e descreva claramente as mudanças.

**Colaboradores**

- [Lidriel](https://github.com/Lidriel)

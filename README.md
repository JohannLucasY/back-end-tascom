# Biblioteca API

API de gerenciamento de biblioteca feita como projeto final do módulo **APIs RESTful com NestJS**.
Administradores cadastram livros, e usuários pegam livros emprestados e os devolvem. O controle de estoque, a autenticação JWT e a documentação no Swagger já vêm prontos.

**Stack:** NestJS · TypeScript · TypeORM · SQLite · JWT · Swagger

## Como iniciar

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
cp .env.example .env
npm run start:dev
```

Pronto: o banco `dados.sqlite` e as tabelas são criados automaticamente.

- API: http://localhost:3000
- Documentação (Swagger): **http://localhost:3000/docs**
- Login de administrador: `admin@biblioteca.com` / `admin123`

No Swagger, faça login em `POST /auth/login`, copie o `access_token`, clique em **Authorize** e cole o token.

## Variáveis de ambiente

Definidas no `.env` (veja o `.env.example`):

| Variável | Descrição |
|---|---|
| `PORT` | Porta da API (padrão `3000`) |
| `DB_PATH` | Arquivo do banco SQLite |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Segredo e validade do token |
| `ADMIN_NOME` / `ADMIN_EMAIL` / `ADMIN_SENHA` | Administrador criado na primeira execução |

## Organização em camadas

Cada recurso (`auth`, `usuarios`, `livros`, `emprestimos`) tem sua própria pasta com a mesma estrutura:

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| Module | `livros.module.ts` | Junta as peças do recurso |
| Controller | `livros.controller.ts` | Rotas HTTP, sem regra de negócio |
| Service | `livros.service.ts` | Regras de negócio e erros HTTP |
| DTO | `dto/` | Valida os dados de entrada |
| Entity | `entities/` | Modelo da tabela (TypeORM) |

## Rotas

| Método | Rota | Acesso |
|---|---|---|
| POST | `/auth/cadastro` | público |
| POST | `/auth/login` | público |
| GET | `/auth/perfil` | logado |
| GET | `/livros` · `/livros/:id` | logado |
| POST · PATCH · DELETE | `/livros` · `/livros/:id` | admin |
| POST | `/emprestimos` | logado |
| GET | `/emprestimos` · `/emprestimos/:id` | logado (usuário vê só os seus) |
| PATCH | `/emprestimos/:id/devolucao` | dono ou admin |

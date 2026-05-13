# NestJS Clean CRUD Template

Template escalável para APIs REST com **NestJS**, **TypeORM**, **PostgreSQL**, **Docker** e **Swagger**.

Projeto com estrutura modular organizada por caso de uso, seguindo boas práticas de código limpo, separação de responsabilidades e padrões do ecossistema NestJS.

---

## 🚀 Tecnologias

- [NestJS](https://nestjs.com/) — Framework Node.js progressivo
- [TypeScript](https://www.typescriptlang.org/) — Superset tipado do JavaScript
- [TypeORM](https://typeorm.io/) — ORM para TypeScript/JavaScript
- [PostgreSQL](https://www.postgresql.org/) — Banco de dados relacional
- [Docker & Docker Compose](https://www.docker.com/) — Containerização
- [Swagger/OpenAPI](https://swagger.io/) — Documentação interativa da API
- [class-validator](https://github.com/typestack/class-validator) — Validação de DTOs
- [class-transformer](https://github.com/typestack/class-transformer) — Transformação de objetos

---

## 📁 Estrutura de Pastas

```
src
├── app.module.ts                    # Módulo raiz da aplicação
├── main.ts                          # Entry point com configurações globais
├── config
│   ├── env.validation.ts            # Validação de variáveis de ambiente
│   └── swagger.config.ts            # Configuração do Swagger
├── database
│   ├── data-source.ts               # DataSource para CLI do TypeORM
│   └── migrations                   # Migrations do banco de dados
├── common
│   └── dtos
│       └── pagination-response.dto.ts
├── health
│   ├── health.controller.ts         # Health check endpoint
│   └── health.module.ts
└── modules
    └── products
        ├── controllers
        │   ├── save/                # POST /products
        │   ├── find/                # GET /products e GET /products/:id
        │   ├── update/              # PATCH /products/:id
        │   ├── delete/              # DELETE /products/:id
        │   └── export/              # GET /products/export
        ├── dtos
        │   ├── request/             # DTOs de entrada
        │   └── response/            # DTOs de saída
        ├── entities/                # Entidades TypeORM
        ├── mappers/                 # Conversão entity → response DTO
        ├── protocols/               # Contratos/interfaces
        ├── repositories/            # Acesso ao banco (TypeORM)
        ├── services/                # Casos de uso
        ├── validations/             # Regras de negócio reutilizáveis
        └── product.module.ts        # Módulo do domínio
```

---

## 🏃 Como Rodar Localmente (sem Docker)

### Pré-requisitos

- Node.js 20+
- PostgreSQL rodando localmente

### Passos

```bash
# 1. Copie o arquivo de ambiente
cp .env.example .env

# 2. Edite o .env com as credenciais do seu banco local
# DB_HOST=localhost

# 3. Instale as dependências
npm install

# 4. Execute as migrations
npm run migration:run

# 5. Inicie em modo desenvolvimento
npm run start:dev
```

---

## 🐳 Como Rodar com Docker Compose

```bash
# 1. Copie o arquivo de ambiente
cp .env.example .env

# 2. Suba os containers
docker compose up --build

# 3. Em outro terminal, execute as migrations
docker compose exec api npm run migration:run
```

### Adminer (opcional)

Para acessar o Adminer (gerenciador de banco visual):

```bash
docker compose --profile tools up -d
```

Acesse: http://localhost:8080

---

## 📄 Swagger

A documentação interativa da API está disponível em:

**http://localhost:3000/docs**

---

## 🔗 Endpoints Disponíveis

| Método | Rota                         | Descrição                      |
| ------ | ---------------------------- | ------------------------------ |
| GET    | `/api/v1/health`             | Health check                   |
| GET    | `/api/v1/products`           | Listar produtos (paginado)     |
| GET    | `/api/v1/products/:id`       | Buscar produto por ID          |
| POST   | `/api/v1/products`           | Criar produto                  |
| PATCH  | `/api/v1/products/:id`       | Atualizar produto parcialmente |
| DELETE | `/api/v1/products/:id`       | Remover produto (soft delete)  |
| GET    | `/api/v1/products/export`    | Exportar produtos em CSV       |

---

## 📦 Exemplo de Payload — Criar Produto

```json
{
  "name": "Camiseta Básica",
  "sku": "CAM-BAS-001",
  "description": "Camiseta de algodão 100% confortável",
  "price": 49.90,
  "quantity": 100,
  "isActive": true
}
```

---

## 🔍 Exemplo de Query Params — Buscar Produtos

```
GET /api/v1/products?search=camiseta&isActive=true&minPrice=10&maxPrice=100&page=1&limit=10
```

| Parâmetro  | Tipo    | Descrição                         |
| ---------- | ------- | --------------------------------- |
| search     | string  | Busca por nome ou descrição       |
| sku        | string  | Filtrar por SKU exato             |
| isActive   | boolean | Filtrar por status ativo/inativo  |
| minPrice   | number  | Preço mínimo                      |
| maxPrice   | number  | Preço máximo                      |
| page       | integer | Página atual (padrão: 1)          |
| limit      | integer | Itens por página (padrão: 10, máx: 100) |

---

## 🗃️ Migrations

### Criar uma nova migration

```bash
npm run migration:generate -- src/database/migrations/NomeDaMigration
```

### Executar migrations pendentes

```bash
npm run migration:run
```

### Reverter última migration

```bash
npm run migration:revert
```

---

## 🏗️ Responsabilidade de Cada Pasta

### `controllers/`
Recebem requisições HTTP, validam parâmetros e delegam para o service correspondente. **Não contêm regra de negócio.** Cada operação (save, find, update, delete, export) fica em seu próprio diretório com controller e arquivo Swagger separados.

### `services/`
Representam **casos de uso**. Cada service tem um método principal `execute()` que orquestra a lógica de negócio, chamando repositórios, validações e mappers.

### `repositories/`
Concentram todo o acesso ao banco de dados usando TypeORM. Implementam o contrato definido em `protocols/`.

### `entities/`
Definem as entidades TypeORM que mapeiam as tabelas do banco. **Nunca são retornadas diretamente pela API.**

### `dtos/`
- **`request/`** — DTOs de entrada com validação via `class-validator`
- **`response/`** — DTOs de saída com decorators do Swagger

### `mappers/`
Convertem entidades em DTOs de resposta. Centralizam a transformação de dados.

### `validations/`
Regras de negócio reutilizáveis (ex: verificar existência, unicidade de SKU, ranges de preço). Lançam exceções HTTP apropriadas.

### `protocols/`
Interfaces/contratos que definem o formato esperado dos repositórios. Facilitam testes e desacoplamento.

### `swagger/` (arquivos `.swagger.ts`)
Decorators do Swagger agrupados por operação usando `applyDecorators`. Mantêm os controllers limpos.

---

## ✅ Boas Práticas Adotadas

- **Separação por caso de uso** — Cada operação CRUD é um service independente
- **Controllers magros** — Apenas recebem HTTP e delegam para services
- **Repository Pattern** — Isolamento do TypeORM via contratos
- **Mapper Pattern** — Entidades nunca expostas diretamente na API
- **DTOs separados** — Request e response DTOs distintos
- **Swagger por operação** — Documentação organizada em arquivos `.swagger.ts`
- **Validação global** — `ValidationPipe` com `whitelist` e `forbidNonWhitelisted`
- **Validação de ambiente** — Variáveis validadas no bootstrap
- **Soft delete** — Produtos não são excluídos fisicamente
- **Migrations** — Sem `synchronize: true`, controle total do schema
- **Código explícito** — Sem abstrações desnecessárias ou over-engineering

---

## 📝 Como Criar um Novo Módulo

Para criar um novo módulo seguindo o mesmo padrão (ex: `orders`):

1. Crie a estrutura em `src/modules/orders/`:
   ```
   orders/
   ├── controllers/
   │   ├── save/
   │   ├── find/
   │   ├── update/
   │   └── delete/
   ├── dtos/
   │   ├── request/
   │   └── response/
   ├── entities/
   ├── mappers/
   ├── protocols/
   ├── repositories/
   ├── services/
   ├── validations/
   └── order.module.ts
   ```

2. Crie a **entity** com os campos do domínio
3. Crie o **contrato** em `protocols/` com a interface do repository
4. Implemente o **repository** com TypeORM
5. Crie os **DTOs** de request e response
6. Crie o **mapper** para converter entity → response DTO
7. Crie as **validações de negócio** necessárias
8. Crie os **services** (um por caso de uso)
9. Crie os **controllers** e arquivos **swagger**
10. Registre tudo no **módulo**
11. Importe o módulo no `app.module.ts`
12. Crie a **migration** para a tabela

```bash
npm run migration:generate -- src/database/migrations/CreateOrders
npm run migration:run
```

---

## 📜 Licença

MIT

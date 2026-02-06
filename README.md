# FlowMapper

FlowMapper é uma aplicação web para mapeamento de processos empresariais. O projeto é composto por um backend em Node.js/Fastify com Prisma e um frontend em Next.js.

## 📋 Estrutura do projeto

```
flowmapper/
├── backend/          # API REST Fastify
└── frontend/         # Aplicação Next.js
```

---

## 🚀 Instalação e configuração

### Pré-requisitos:
- Node.js (v18 ou superior)
- npm ou yarn
- Docker e Docker Compose (opcional, recomendado para backend)
- PostgreSQL (para banco de dados caso não for usar o Docker)

---

## 📦 Back-end

### Opção 1 — Rodar localmente (sem Docker)

1. **Navegue até o diretório do backend:**

```bash
cd backend
```

2. **Instale as dependências:**

```bash
npm install
```

3. **Configure as variáveis de ambiente:**

Copie o arquivo de exemplo e crie o .env:

```env
cp .env.example .env
```
E ajuste as variáveis no .env. 

4. **Execute as migrações do banco de dados:**

```bash
npx prisma migrate dev
```

5. **Popular o banco com dados iniciais (opcional):**

```bash
npx prisma db seed
```

6. **Executar o back-end**

```bash
npm run dev
```

### Opção 2 — Rodar com Docker

1. **Configure as variáveis de ambiente:**
Copie o arquivo de exemplo e crie o .env:

```env
cp .env.example .env
```
E ajuste as variáveis no .env. 

2. **Suba os containers**

```bash
docker compose up -d
```

3. **Execute as migrations (apenas na primeira vez)**

```bash
docker compose exec backend npx prisma migrate deploy
```

4. **Rode o seed (opcional)**

```bash
docker compose exec backend npx prisma db seed
```

O servidor estará disponível em `http://localhost:3003`.


## 🎨 Front-end

1. **Navegue até o diretório do frontend:**

```bash
cd frontend
```

2. **Instale as dependências:**

```bash
npm install
```

3. **Configure as variáveis de ambiente:**

Copie o arquivo de exemplo e crie o .env:

```env
cp .env.example .env.local
```
E ajuste as variáveis no .env.local. 

**Executar o front-end**

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.
